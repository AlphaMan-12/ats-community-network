using System.Diagnostics;
using System.Text;
using System.Text.RegularExpressions;

namespace ATCN.Client;

internal static class Program
{
    [STAThread]
    private static void Main()
    {
        ApplicationConfiguration.Initialize();
        Application.Run(new MainForm());
    }
}

internal sealed class MainForm : Form
{
    private const int TargetSize = 128;
    private const string SteamAppUri = "steam://run/270880";
    private readonly TextBox _pathBox = new();
    private readonly Label _status = new();
    private readonly Label _backupInfo = new();
    private string? _configPath;

    private static readonly Color BackgroundColor = Color.FromArgb(7, 12, 19);
    private static readonly Color PanelColor = Color.FromArgb(14, 23, 34);
    private static readonly Color Cyan = Color.FromArgb(39, 215, 238);
    private static readonly Color TextColor = Color.FromArgb(232, 241, 246);
    private static readonly Color Muted = Color.FromArgb(145, 165, 178);

    public MainForm()
    {
        Text = "ATCN Client — American Truck Convoy Network";
        StartPosition = FormStartPosition.CenterScreen;
        MinimumSize = new Size(760, 570);
        Size = new Size(850, 640);
        BackColor = BackgroundColor;
        ForeColor = TextColor;
        Font = new Font("Segoe UI", 10F);
        FormBorderStyle = FormBorderStyle.FixedSingle;
        MaximizeBox = false;
        BuildInterface();
        DetectConfig();
    }

    private void BuildInterface()
    {
        var root = new TableLayoutPanel
        {
            Dock = DockStyle.Fill, ColumnCount = 1, RowCount = 6,
            Padding = new Padding(28, 22, 28, 22), BackColor = BackgroundColor
        };
        root.RowStyles.Add(new RowStyle(SizeType.Absolute, 82));
        root.RowStyles.Add(new RowStyle(SizeType.Absolute, 84));
        root.RowStyles.Add(new RowStyle(SizeType.Absolute, 92));
        root.RowStyles.Add(new RowStyle(SizeType.Absolute, 96));
        root.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
        root.RowStyles.Add(new RowStyle(SizeType.Absolute, 42));
        Controls.Add(root);

        var header = new Panel { Dock = DockStyle.Fill, BackColor = BackgroundColor };
        header.Controls.Add(new Label { Text = "ATCN  //", Font = new Font("Segoe UI", 27F, FontStyle.Bold), ForeColor = Cyan, AutoSize = true, Location = new Point(0, 0) });
        header.Controls.Add(new Label { Text = "AMERICAN TRUCK CONVOY NETWORK  •  CLIENT PREVIEW", Font = new Font("Segoe UI", 8.5F, FontStyle.Bold), ForeColor = Muted, AutoSize = true, Location = new Point(4, 48) });
        root.Controls.Add(header, 0, 0);

        var target = Card();
        target.Controls.Add(new Label { Text = "CONVOY CONFIGURATION", ForeColor = Muted, Font = new Font("Segoe UI", 8.5F, FontStyle.Bold), AutoSize = true, Location = new Point(18, 12) });
        target.Controls.Add(new Label { Text = "128 PLAYER TARGET", ForeColor = Cyan, Font = new Font("Segoe UI", 23F, FontStyle.Bold), AutoSize = true, Location = new Point(16, 31) });
        target.Controls.Add(new Label { Text = "Experimental ATS Convoy configuration • all participants must match", ForeColor = TextColor, Font = new Font("Segoe UI", 9F), AutoSize = true, Location = new Point(310, 48) });
        root.Controls.Add(target, 0, 1);

        var location = Card();
        location.Controls.Add(new Label { Text = "AMERICAN TRUCK SIMULATOR CONFIGURATION", ForeColor = Muted, Font = new Font("Segoe UI", 8.5F, FontStyle.Bold), AutoSize = true, Location = new Point(16, 10) });
        _pathBox.ReadOnly = true;
        _pathBox.BackColor = Color.FromArgb(5, 10, 16);
        _pathBox.ForeColor = TextColor;
        _pathBox.BorderStyle = BorderStyle.FixedSingle;
        _pathBox.SetBounds(16, 36, 590, 30);
        location.Controls.Add(_pathBox);
        var browse = MakeButton("LOCATE", 620, 35, 112, 32, true);
        browse.Click += (_, _) => BrowseForConfig();
        location.Controls.Add(browse);
        root.Controls.Add(location, 0, 2);

        var actions = Card();
        var apply = MakeButton("PREPARE 128 PLAYERS", 16, 20, 220, 48);
        apply.Click += (_, _) => ApplyConfig();
        actions.Controls.Add(apply);
        var restore = MakeButton("RESTORE BACKUP", 250, 20, 190, 48, true);
        restore.Click += (_, _) => RestoreBackup();
        actions.Controls.Add(restore);
        var launch = MakeButton("LAUNCH ATS  ↗", 454, 20, 278, 48);
        launch.Click += (_, _) => LaunchGame();
        actions.Controls.Add(launch);
        root.Controls.Add(actions, 0, 3);

        var notes = Card();
        notes.Controls.Add(new Label { Text = "WHAT THIS CLIENT DOES", ForeColor = Cyan, Font = new Font("Segoe UI", 9F, FontStyle.Bold), AutoSize = true, Location = new Point(18, 14) });
        notes.Controls.Add(new Label
        {
            Text = "• Finds your ATS config.cfg and changes g_max_convoy_size to 128.\r\n" +
                   "• Creates a timestamped backup before changing your settings.\r\n" +
                   "• Can restore the newest ATCN backup.\r\n" +
                   "• Launches ATS through Steam.",
            ForeColor = TextColor, Font = new Font("Segoe UI", 9.5F), AutoSize = true, Location = new Point(18, 42)
        });
        _backupInfo.Text = "Backup: not created in this session.";
        _backupInfo.ForeColor = Muted;
        _backupInfo.AutoSize = true;
        _backupInfo.Location = new Point(18, 116);
        notes.Controls.Add(_backupInfo);
        _status.Text = "Ready. Locate your ATS configuration to begin.";
        _status.ForeColor = Cyan;
        _status.AutoSize = true;
        _status.Location = new Point(18, 146);
        notes.Controls.Add(_status);
        root.Controls.Add(notes, 0, 4);

        var footer = new Panel { Dock = DockStyle.Fill, BackColor = BackgroundColor };
        footer.Controls.Add(new Label { Text = "ATCN CLIENT PREVIEW  •  NOT AN OFFICIAL SCS SOFTWARE PRODUCT", ForeColor = Muted, Font = new Font("Segoe UI", 8F), AutoSize = true, Location = new Point(0, 10) });
        var website = new LinkLabel { Text = "ATCN WEBSITE", LinkColor = Cyan, ActiveLinkColor = Color.White, AutoSize = true, Location = new Point(590, 8) };
        website.LinkClicked += (_, _) => Process.Start(new ProcessStartInfo("https://alphaman-12.github.io/ats-community-network/") { UseShellExecute = true });
        footer.Controls.Add(website);
        root.Controls.Add(footer, 0, 5);
    }

    private Panel Card() => new() { Dock = DockStyle.Fill, BackColor = PanelColor, Margin = new Padding(0, 0, 0, 10) };

    private Button MakeButton(string text, int x, int y, int width, int height, bool ghost = false)
    {
        var button = new Button
        {
            Text = text, FlatStyle = FlatStyle.Flat,
            BackColor = ghost ? Color.FromArgb(20, 33, 47) : Color.FromArgb(8, 75, 91),
            ForeColor = ghost ? TextColor : Color.White,
            Font = new Font("Segoe UI", 9F, FontStyle.Bold),
            Cursor = Cursors.Hand, Location = new Point(x, y), Size = new Size(width, height)
        };
        button.FlatAppearance.BorderColor = ghost ? Color.FromArgb(48, 82, 99) : Cyan;
        button.FlatAppearance.BorderSize = 1;
        return button;
    }

    private void DetectConfig()
    {
        var documents = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments);
        var candidate = Path.Combine(documents, "American Truck Simulator", "config.cfg");
        if (File.Exists(candidate))
        {
            SetConfigPath(candidate);
            SetStatus("ATS configuration detected. You can prepare the 128-player setting.", Cyan);
        }
        else
        {
            _pathBox.Text = "ATS config.cfg not found automatically — use LOCATE.";
            SetStatus("Could not auto-detect ATS Documents folder. Use LOCATE.", Color.FromArgb(224, 170, 80));
        }
    }

    private void BrowseForConfig()
    {
        using var dialog = new OpenFileDialog
        {
            Title = "Select American Truck Simulator config.cfg",
            Filter = "ATS configuration (config.cfg)|config.cfg|All files (*.*)|*.*",
            CheckFileExists = true
        };
        if (dialog.ShowDialog(this) == DialogResult.OK)
        {
            if (!string.Equals(Path.GetFileName(dialog.FileName), "config.cfg", StringComparison.OrdinalIgnoreCase))
            {
                MessageBox.Show(this, "Please select the ATS config.cfg file.", "ATCN Client", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }
            SetConfigPath(dialog.FileName);
            SetStatus("ATS configuration selected.", Cyan);
        }
    }

    private void SetConfigPath(string path) { _configPath = path; _pathBox.Text = path; }

    private void ApplyConfig()
    {
        if (!EnsureConfigSelected()) return;
        if (IsGameRunning())
        {
            MessageBox.Show(this, "Please close American Truck Simulator before changing its configuration.", "Close ATS first", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }
        try
        {
            var content = File.ReadAllText(_configPath!);
            var pattern = new Regex("(?m)^(\\\\s*uset\\\\s+g_max_convoy_size\\\\s+\")[^\"]*(\".*)$");
            var replacement = "$1" + TargetSize + "$2";
            string updated;
            if (pattern.IsMatch(content)) updated = pattern.Replace(content, replacement, 1);
            else updated = content.TrimEnd() + Environment.NewLine + $"uset g_max_convoy_size \\"{TargetSize}\\"" + Environment.NewLine;

            if (updated == content)
            {
                SetStatus("Your ATS client is already configured for 128.", Color.FromArgb(89, 224, 160));
                return;
            }
            var backup = _configPath + ".atcn-backup-" + DateTime.Now.ToString("yyyyMMdd-HHmmss");
            File.Copy(_configPath!, backup, false);
            File.WriteAllText(_configPath!, updated, new UTF8Encoding(false));
            _backupInfo.Text = "Backup created: " + Path.GetFileName(backup);
            SetStatus("Applied g_max_convoy_size = 128. Restart ATS if it was recently open.", Color.FromArgb(89, 224, 160));
        }
        catch (Exception ex)
        {
            MessageBox.Show(this, "Could not update the ATS configuration.\r\n\r\n" + ex.Message, "ATCN Client", MessageBoxButtons.OK, MessageBoxIcon.Error);
            SetStatus("Configuration update failed.", Color.FromArgb(255, 91, 99));
        }
    }

    private void RestoreBackup()
    {
        if (!EnsureConfigSelected()) return;
        try
        {
            var directory = Path.GetDirectoryName(_configPath!)!;
            var backups = Directory.GetFiles(directory, Path.GetFileName(_configPath!) + ".atcn-backup-*")
                .OrderByDescending(File.GetLastWriteTimeUtc).ToArray();
            if (backups.Length == 0)
            {
                MessageBox.Show(this, "No ATCN backup was found beside the selected config.cfg.", "No backup found", MessageBoxButtons.OK, MessageBoxIcon.Information);
                return;
            }
            if (IsGameRunning())
            {
                MessageBox.Show(this, "Please close ATS before restoring its configuration.", "Close ATS first", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }
            File.Copy(backups[0], _configPath!, true);
            _backupInfo.Text = "Restored: " + Path.GetFileName(backups[0]);
            SetStatus("Original ATS configuration restored from the newest ATCN backup.", Color.FromArgb(89, 224, 160));
        }
        catch (Exception ex)
        {
            MessageBox.Show(this, "Could not restore the backup.\r\n\r\n" + ex.Message, "ATCN Client", MessageBoxButtons.OK, MessageBoxIcon.Error);
            SetStatus("Backup restore failed.", Color.FromArgb(255, 91, 99));
        }
    }

    private void LaunchGame()
    {
        try
        {
            Process.Start(new ProcessStartInfo(SteamAppUri) { UseShellExecute = true });
            SetStatus("Steam was asked to launch American Truck Simulator.", Cyan);
        }
        catch (Exception ex)
        {
            MessageBox.Show(this, "Could not open ATS through Steam. Check that Steam and ATS are installed.\r\n\r\n" + ex.Message, "Launch failed", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    private bool EnsureConfigSelected()
    {
        if (!string.IsNullOrWhiteSpace(_configPath) && File.Exists(_configPath)) return true;
        MessageBox.Show(this, "Select your American Truck Simulator config.cfg first.", "ATS configuration required", MessageBoxButtons.OK, MessageBoxIcon.Information);
        return false;
    }

    private static bool IsGameRunning() => Process.GetProcessesByName("amtrucks").Length > 0;
    private void SetStatus(string message, Color color) { _status.Text = message; _status.ForeColor = color; }
}