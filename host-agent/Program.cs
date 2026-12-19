using System.Net.Http.Headers;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.Json;
using System.Security.Cryptography;

namespace ATCN.HostAgent;

internal static class Program
{
    private const string ApiKey = "AIzaSyAvmuCWe2lPox4tnBCcZJS5SYqsKkW0R3U";
    private const string ProjectId = "atcn-36a35";
    private const string CredentialTarget = "ATCN.HostAgent.Firebase";
    private const string Version = "0.1.0";
    private static readonly HttpClient Http = new() { Timeout = TimeSpan.FromSeconds(20) };
    private static string? _idToken;
    private static string? _uid;
    private static DateTimeOffset _tokenExpiresAt;
    private static readonly CancellationTokenSource Stop = new();

    [STAThread]
    private static async Task Main()
    {
        Console.Title = "ATCN Host Agent";
        Console.CancelKeyPress += (_, e) => { e.Cancel = true; Stop.Cancel(); };
        Console.WriteLine("ATCN // PRIVATE HOST AGENT");
        Console.WriteLine("Secure heartbeat preview — no server commands are executed by this build.");
        Console.WriteLine();

        if (!OperatingSystem.IsWindows())
        {
            Console.WriteLine("This application requires Windows.");
            return;
        }

        try
        {
            var saved = CredentialVault.Read(CredentialTarget);
            string email;
            string password;
            if (saved is null)
            {
                Console.Write("Dedicated host-agent Firebase account email: ");
                email = Console.ReadLine()?.Trim() ?? "";
                Console.Write("Password (input hidden): ");
                password = ReadPassword();
                if (email.Length == 0 || password.Length == 0) throw new InvalidOperationException("Email and password are required.");
                CredentialVault.Write(CredentialTarget, email, password);
                Console.WriteLine("Credentials saved in Windows Credential Manager.");
            }
            else
            {
                email = saved.Value.UserName;
                password = saved.Value.Password;
                Console.WriteLine($"Using saved host identity: {email}");
            }

            await SignIn(email, password, Stop.Token);
            Console.WriteLine($"Authenticated host identity. UID: {_uid}");
            await SetHeartbeat("online", Stop.Token);
            Console.WriteLine("HOST AGENT ONLINE — heartbeat active (30-second interval).");
            Console.WriteLine("Keep this window open while the ATS Dedicated Server is running.");
            Console.WriteLine("Press Ctrl+C to stop.");

            using var timer = new PeriodicTimer(TimeSpan.FromSeconds(30));
            while (await timer.WaitForNextTickAsync(Stop.Token))
            {
                try
                {
                    // Refresh the ID token periodically using the locally protected credential.
                    if (DateTimeOffset.UtcNow >= _tokenExpiresAt) await SignIn(email, password, Stop.Token);
                    await SetHeartbeat("online", Stop.Token);
                    Console.WriteLine($"Heartbeat OK · {DateTimeOffset.Now:T}");
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"Connection issue: {ex.Message}");
                }
            }
        }
        catch (OperationCanceledException) { }
        catch (Exception ex)
        {
            Console.WriteLine("HOST AGENT ERROR: " + ex.Message);
            Console.WriteLine("Check the host account, custom claim and Firestore rules.");
        }
        finally
        {
            if (_idToken is not null && _uid is not null)
            {
                try { await SetHeartbeat("offline", CancellationToken.None); }
                catch { /* The admin dashboard marks stale heartbeats offline automatically. */ }
            }
            Console.WriteLine("Host Agent stopped.");
        }
    }

    private static async Task SignIn(string email, string password, CancellationToken ct)
    {
        var url = $"https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key={ApiKey}";
        using var response = await Http.PostAsync(url,
            new StringContent(JsonSerializer.Serialize(new { email, password, returnSecureToken = true }), Encoding.UTF8, "application/json"), ct);
        var body = await response.Content.ReadAsStringAsync(ct);
        if (!response.IsSuccessStatusCode) throw new InvalidOperationException("Firebase sign-in failed: " + ReadFirebaseError(body));
        using var json = JsonDocument.Parse(body);
        _idToken = json.RootElement.GetProperty("idToken").GetString();
        _uid = json.RootElement.GetProperty("localId").GetString();
        var expiresIn = int.TryParse(json.RootElement.GetProperty("expiresIn").GetString(), out var seconds) ? seconds : 3600;
        _tokenExpiresAt = DateTimeOffset.UtcNow.AddSeconds(Math.Max(60, expiresIn - 300));
        if (string.IsNullOrWhiteSpace(_idToken) || string.IsNullOrWhiteSpace(_uid))
            throw new InvalidOperationException("Firebase did not return a valid host identity.");
    }

    private static async Task SetHeartbeat(string status, CancellationToken ct)
    {
        var uid = _uid ?? throw new InvalidOperationException("Host identity is not signed in.");
        var token = _idToken ?? throw new InvalidOperationException("Host identity is not signed in.");
        var fields = new
        {
            status = new { stringValue = status },
            hostname = new { stringValue = Environment.MachineName },
            agentVersion = new { stringValue = Version },
            lastSeenAt = new { timestampValue = DateTimeOffset.UtcNow.ToString("yyyy-MM-dd'T'HH:mm:ss.fff'Z'") }
        };
        var url = $"https://firestore.googleapis.com/v1/projects/{ProjectId}/databases/(default)/documents/hostAgents/{Uri.EscapeDataString(uid)}?updateMask.fieldPaths=status&updateMask.fieldPaths=hostname&updateMask.fieldPaths=agentVersion&updateMask.fieldPaths=lastSeenAt";
        using var request = new HttpRequestMessage(HttpMethod.Patch, url);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        request.Content = new StringContent(JsonSerializer.Serialize(new { fields }), Encoding.UTF8, "application/json");
        using var response = await Http.SendAsync(request, ct);
        var body = await response.Content.ReadAsStringAsync(ct);
        if (!response.IsSuccessStatusCode) throw new InvalidOperationException("Heartbeat rejected: " + ReadFirebaseError(body));
    }

    private static string ReadFirebaseError(string body)
    {
        try { using var j = JsonDocument.Parse(body); return j.RootElement.GetProperty("error").GetProperty("message").GetString() ?? "Unknown Firebase error"; }
        catch { return "HTTP request failed"; }
    }

    private static string ReadPassword()
    {
        var value = new StringBuilder();
        while (true)
        {
            var key = Console.ReadKey(true);
            if (key.Key == ConsoleKey.Enter) { Console.WriteLine(); break; }
            if (key.Key == ConsoleKey.Backspace && value.Length > 0) { value.Length--; continue; }
            if (!char.IsControl(key.KeyChar)) value.Append(key.KeyChar);
        }
        return value.ToString();
    }
}

internal static class CredentialVault
{
    private const uint Generic = 1;
    private const uint LocalMachine = 2;

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct NativeCredential
    {
        public uint Flags;
        public uint Type;
        public string TargetName;
        public string? Comment;
        public System.Runtime.InteropServices.ComTypes.FILETIME LastWritten;
        public uint CredentialBlobSize;
        public IntPtr CredentialBlob;
        public uint Persist;
        public uint AttributeCount;
        public IntPtr Attributes;
        public string? TargetAlias;
        public string UserName;
    }

    [DllImport("Advapi32.dll", EntryPoint = "CredWriteW", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool CredWrite(ref NativeCredential credential, uint flags);
    [DllImport("Advapi32.dll", EntryPoint = "CredReadW", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool CredRead(string target, uint type, uint flags, out IntPtr credential);
    [DllImport("Advapi32.dll", SetLastError = true)]
    private static extern void CredFree(IntPtr buffer);

    public static void Write(string target, string userName, string password)
    {
        var blob = Encoding.Unicode.GetBytes(password);
        var memory = Marshal.AllocHGlobal(blob.Length);
        try
        {
            Marshal.Copy(blob, 0, memory, blob.Length);
            var item = new NativeCredential
            {
                Type = Generic, TargetName = target, UserName = userName,
                CredentialBlob = memory, CredentialBlobSize = (uint)blob.Length,
                Persist = LocalMachine
            };
            if (!CredWrite(ref item, 0)) throw new System.ComponentModel.Win32Exception(Marshal.GetLastWin32Error(), "Could not save credentials to Windows Credential Manager.");
        }
        finally { CryptographicOperations.ZeroMemory(blob); Marshal.FreeHGlobal(memory); }
    }

    public static (string UserName, string Password)? Read(string target)
    {
        if (!CredRead(target, Generic, 0, out var pointer)) return null;
        try
        {
            var item = Marshal.PtrToStructure<NativeCredential>(pointer);
            var bytes = new byte[item.CredentialBlobSize];
            Marshal.Copy(item.CredentialBlob, bytes, 0, bytes.Length);
            return (item.UserName, Encoding.Unicode.GetString(bytes).TrimEnd('\0'));
        }
        finally { CredFree(pointer); }
    }
}
