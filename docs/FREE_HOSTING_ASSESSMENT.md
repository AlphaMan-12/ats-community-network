# ATCN Hosting Assessment — Free Tier Reality Check

**Reviewed:** 13 December 2026  
**Scope:** Public ATCN website and American Truck Simulator dedicated-server hosting. Oracle Cloud and Supabase are excluded. The goal is to avoid paid dependencies and not promise uptime that a free tier cannot deliver.

## Keep the two workloads separate

- **Website:** GitHub Pages is appropriate for the current static HTML/CSS/JavaScript site.
- **Game server:** Needs a continuously running dedicated-server process, inbound game networking, stable public reachability and enough CPU/RAM. A static-site host or ordinary web API host is not a substitute.

## Provider comparison

| Option | Free offer documented by provider | ATS server verdict |
|---|---|---|
| Google Cloud Compute Engine | One non-preemptible e2-micro VM in selected US regions, 30 GB standard persistent disk and 1 GB/month outbound transfer under the Free Tier. A billing account is required and over-limit use can be billed. | A real VM, so it is the closest cloud experiment. However, e2-micro is very small, free regions are US-only, and 1 GB outbound transfer is restrictive. Do not treat it as a validated ATS host. |
| Render free web service | 750 free instance-hours/workspace/month; free web services spin down after 15 minutes without inbound traffic. | Not appropriate for the dedicated game server. This is a web-service tier, not a general-purpose game VM; idle spin-down also conflicts with 24/7 operation. |
| AWS EC2 Free Tier | Current offer is credit/time limited for eligible new accounts; terms depend on account eligibility and offer period. | Not a permanent free-hosting solution. Do not build a 24/7 commitment around it. |
| Existing PC | No additional cloud compute charge if the machine and connection are already available. | Suitable for a private test or scheduled convoy. It is not cloud hosting and stops when the PC, power or internet goes offline. Public access may need router port forwarding. |

## Recommendation

1. Keep the website on GitHub Pages.
2. Do not put the ATS process on Render's free web-service tier.
3. Keep Google Cloud e2-micro as a research/lab possibility only. Before using it, verify account eligibility, billing safeguards, network egress, public IP costs, inbound TCP/UDP rules and whether the VM can actually run the dedicated server reliably.
4. Use an existing PC for the first private technical test if a cloud host cannot be proven free and adequate.
5. Do not announce 24/7 uptime or 128-player capacity. The standard official SCS Convoy dedicated server is documented for up to 8 players per session.
6. Only mark the server ONLINE after it has been reached successfully from a network outside the host.

## Official provider references

- Google Cloud Free Tier: https://docs.cloud.google.com/free/docs/free-cloud-features
- Render free-service limitations: https://render.com/docs/free
- AWS EC2 Free Tier: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-free-tier-usage.html
- SCS ATS dedicated-server documentation: https://modding.scssoft.com/wiki/Documentation/Tools/Dedicated_Server

**Current result:** No free cloud host has yet been verified as both adequately resourced and suitable for a persistent, publicly reachable ATS dedicated server. The server is still **NOT DEPLOYED**.
