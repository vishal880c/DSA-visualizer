import type { CsChapter } from './types';

export const CN_CHAPTERS: CsChapter[] = [
  {
    id: 'cn-basics-switching',
    track: 'cn',
    number: '21',
    title: 'Network Fundamentals, Delay Metrics & Switching',
    readMin: 7,
    overview:
      'Computer networks move bits across shared links connecting billions of devices. Mastering delay formulas, bandwidth vs latency, and circuit vs packet switching gives you instant clarity on every higher protocol.',
    sections: [
      {
        heading: 'The 4 Packet Delays (Nodal Delay)',
        body: 'Every router hop adds four distinct delays to a packet:',
        bullets: [
          'Transmission Delay (Tt) = L / B (packet size L in bits divided by link bandwidth B in bps) — time to push bits onto the wire.',
          'Propagation Delay (Tp) = d / v (distance d divided by signal speed v ≈ 2×10^8 m/s in fiber) — time to travel the wire.',
          'Queueing Delay: waiting inside router output buffers (grows non-linearly under congestion!).',
          'Processing Delay: checking headers, checksums, and routing table lookup (microseconds).',
        ],
      },
      {
        heading: 'Circuit Switching vs Packet Switching',
        body: 'How network capacity is shared across users:',
        bullets: [
          'Circuit Switching (classic PSTN phone lines): reserves a dedicated end-to-end path before sending. Guaranteed constant bandwidth, zero queueing — wastes capacity during silence.',
          'Packet Switching (Internet / IP): splits data into packets sharing links dynamically via statistical multiplexing. Huge efficiency, no setup delay — packets can reorder or drop under congestion.',
        ],
      },
      {
        heading: 'Topologies & Scope',
        body: 'LAN (local office/home), MAN (city), WAN (Internet). Topologies: Star (modern Ethernet switch — single switch SPOF), Mesh (fully connected n(n−1)/2 links — highest fault tolerance), Bus, Ring, Tree.',
      },
    ],
    formula: 'Tt = L / B   |   Tp = d / v   |   RTT ≈ 2 × Tp   |   Efficiency (Stop-and-Wait) = 1 / (1 + 2a), where a = Tp / Tt',
    keyPoints: [
      'Bandwidth is pipe width (Mbps/Gbps); Latency is travel time (ms). High bandwidth does NOT guarantee low latency!',
      'Bandwidth-Delay Product (BDP = B × RTT) measures how many bits can be "in flight" on the link simultaneously.',
      'Half-duplex allows one direction at a time (walkie-talkie); Full-duplex transmits both ways simultaneously (switched Ethernet).',
    ],
    qaList: [
      {
        question: 'If you double fiber bandwidth from 100 Mbps to 200 Mbps, does ping (latency) cut in half?',
        answer:
          'No! Ping measures mostly Propagation Delay (distance / speed of light) + queueing. Doubling bandwidth cuts Transmission Delay (Tt = L/B), which helps bulk downloads much more than tiny ping packets.',
      },
      {
        question: 'How many links are needed for a full mesh of N routers?',
        answer:
          'N × (N − 1) / 2 duplex links, which is O(N²) — great redundancy for small core backbones, impractical for large networks.',
      },
    ],
  },
  {
    id: 'cn-osi-tcpip',
    track: 'cn',
    number: '22',
    title: 'OSI 7-Layer & TCP/IP 4-Layer Reference Models',
    readMin: 8,
    overview:
      'Layered architecture separates complex networking into independent responsibilities. Each layer adds its own header during Encapsulation (sender) and strips it during Decapsulation (receiver).',
    sections: [
      {
        heading: 'All 7 OSI Layers & Protocols',
        body: 'Mnemonic (Top → Bottom): All People Seem To Need Data Processing.',
        bullets: [
          'L7 Application (Data): user-facing protocols — HTTP/HTTPS, DNS, SMTP, IMAP, FTP, SSH, DHCP.',
          'L6 Presentation (Data): serialization, encryption/TLS framing, compression (JSON, Protobuf, JPEG).',
          'L5 Session (Data): dialog control, session tokens, checkpoints.',
          'L4 Transport (Segment / Datagram): process-to-process delivery via ports — TCP, UDP, QUIC.',
          'L3 Network (Packet): logical addressing & routing across networks — IPv4, IPv6, ICMP, OSPF, BGP, Router.',
          'L2 Data Link (Frame): node-to-node delivery using MAC addresses, framing & CRC — Ethernet, Wi-Fi, Switch, ARP.',
          'L1 Physical (Bits): electrical voltages, light pulses, radio waves — Fiber, Cat6, Hub, Repeater.',
        ],
      },
      {
        heading: 'TCP/IP 4-Layer Mapping',
        body: 'The real Internet implements the leaner TCP/IP model: Application (merges OSI 7+6+5), Transport (OSI 4), Internet (OSI 3), and Network Access / Link (merges OSI 2+1).',
      },
    ],
    diagramTitle: 'Encapsulation Down the Stack (PDU Names)',
    diagram: `[ App Data ]                  <- L7 Application
[ TCP Hdr | Data ]            <- L4 Transport  (Segment)
[ IP Hdr | TCP | Data ]       <- L3 Network    (Packet)
[ Eth Hdr | IP | TCP | Data | FCS ] <- L2 Link (Frame)
10110010110010...             <- L1 Physical   (Bits)`,
    table: {
      title: 'Network Devices by Layer',
      headers: ['Device', 'Layer', 'Addressing Used', 'Collision / Broadcast Domain'],
      rows: [
        ['Hub / Repeater', 'L1 Physical', 'None (blind broadcast)', '1 collision, 1 broadcast'],
        ['Switch / Bridge', 'L2 Data Link', '48-bit MAC Address', 'Per-port collision, 1 broadcast'],
        ['Router', 'L3 Network', 'IP Address', 'Splits BOTH collision & broadcast'],
        ['L7 Proxy / WAF', 'L7 Application', 'HTTP URL / Headers', 'Terminates & inspects HTTP'],
      ],
    },
    keyPoints: [
      'IP addresses change rarely (end-to-end logical host); MAC addresses change at EVERY single router hop!',
      'IPv4/Port socket pair uniquely identifies a connection: (SrcIP, SrcPort, DstIP, DstPort, Protocol).',
      'Ports: 0–1023 Well-Known (22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 5432 Postgres, 3306 MySQL, 6379 Redis).',
    ],
    qaList: [
      {
        question: 'Which addresses change when a packet passes through a router?',
        answer:
          'Source and Destination MAC addresses are rewritten at every router hop for the next local link. Source and Destination IP addresses stay the same end-to-end (unless NAT modifies them!).',
      },
      {
        question: 'What is the difference between a Hub and a Switch?',
        answer:
          'A Hub (L1) blindly repeats every bit to all ports causing collisions. A Switch (L2) learns MAC addresses per port and forwards frames only to the intended destination port.',
      },
    ],
  },
  {
    id: 'cn-datalink-arq',
    track: 'cn',
    number: '23',
    title: 'Data Link Layer: Framing, CRC Error Detection & ARQ Protocols',
    readMin: 9,
    overview:
      'The Data Link layer turns a raw noisy physical wire into a reliable hop-by-hop link using framing boundaries, error detection codes, and sliding-window Automatic Repeat Request (ARQ) protocols.',
    sections: [
      {
        heading: 'Error Detection & Correction',
        body: 'Frames get corrupted by electromagnetic noise:',
        bullets: [
          'Parity Bit: detects odd number of bit flips only (misses even flips).',
          'Checksum (used in IP/TCP/UDP): 1’s complement sum of 16-bit words — fast software check.',
          'CRC (Cyclic Redundancy Check — Ethernet/Wi-Fi): treats bits as polynomials mod 2; divides by generator polynomial G(x). Detects all single, double, odd-length, and burst errors ≤ degree(G).',
          'Hamming Code (Error Correction): minimum Hamming distance d_min ≥ 2t + 1 corrects up to t bit errors; d_min ≥ t + 1 detects t errors.',
        ],
      },
      {
        heading: 'Flow Control & Sliding Window ARQ',
        body: 'Let a = Tp / Tt (propagation divided by transmission time). Pipelining allows W frames in flight simultaneously:',
        bullets: [
          'Stop-and-Wait: W = 1. Simple, terrible efficiency η = 1 / (1 + 2a) on high-speed long links.',
          'Go-Back-N (GBN): sender window ≤ 2^k − 1, receiver window = 1. Cumulative ACKs; if frame i drops, sender resends frame i and all subsequent frames.',
          'Selective Repeat (SR): sender window = receiver window ≤ 2^(k−1). Independent ACKs + out-of-order buffering; resends ONLY the lost frame.',
        ],
      },
    ],
    formula: 'GBN max Ws = 2^k - 1 (Wr = 1)   |   SR max Ws = Wr = 2^(k-1)   |   η = min(1, Ws / (1 + 2a))',
    table: {
      title: 'Stop-and-Wait vs Go-Back-N vs Selective Repeat',
      headers: ['Protocol', 'Sender Win (Ws)', 'Receiver Win (Wr)', 'Retransmission', 'Receiver Buffer'],
      rows: [
        ['Stop-and-Wait', '1', '1', '1 frame', 'None'],
        ['Go-Back-N', '2^k − 1', '1', 'Lost + all after (N)', 'No'],
        ['Selective Repeat', '2^(k−1)', '2^(k−1)', 'Only lost frame', 'Yes (out-of-order)'],
      ],
    },
    keyPoints: [
      'Bit Stuffing (HDLC): insert a 0 after every five consecutive 1s so payload never mimics the 01111110 frame flag.',
      'Byte Stuffing: escape reserved flag bytes inside frame payloads.',
      'To hit 100% link efficiency, window size must be at least 1 + 2a frames.',
    ],
    qaList: [
      {
        question: 'Why is the Selective Repeat window capped at 2^(k−1) instead of 2^k − 1?',
        answer:
          'To prevent sequence-number wraparound ambiguity when ACKs are lost. If Ws + Wr > 2^k, the receiver cannot tell a retransmitted old frame apart from a brand-new frame sharing the same sequence number.',
      },
      {
        question: 'What minimum Hamming distance is required to correct 1-bit errors and detect 2-bit errors?',
        answer:
          'Correcting 1 bit needs d_min ≥ 2(1)+1 = 3. Detecting 2 bits also needs d_min ≥ 2+1 = 3. Together d_min = 3 suffices.',
      },
    ],
  },
  {
    id: 'cn-mac-arp-vlan',
    track: 'cn',
    number: '24',
    title: 'MAC Protocols (CSMA/CD, CSMA/CA), VLANs & ARP',
    readMin: 8,
    overview:
      'When multiple devices share one cable or Wi-Fi radio channel, Medium Access Control (MAC) protocols prevent collisions, while ARP bridges IP addresses to hardware MAC addresses on a LAN.',
    sections: [
      {
        heading: 'Random Access MAC Protocols',
        body: 'Evolution of shared channel access:',
        bullets: [
          'Pure ALOHA: transmit anytime; max efficiency 18.4% (vulnerable time = 2 × Tt).',
          'Slotted ALOHA: transmit only at slot start; max efficiency 36.8% (vulnerable time = Tt).',
          'CSMA/CD (Wired Ethernet): Listen before talk + Collision Detection while sending. On collision, send Jam signal and wait Binary Exponential Backoff (0..2^k−1 slots). Requires FrameSize ≥ 2 × Tp × B (min 64 bytes in classic Ethernet!).',
          'CSMA/CA (Wi-Fi 802.11): wireless radios cannot detect collisions while transmitting! Uses ACK, IFS gaps, and optional RTS/CTS handshake to solve the Hidden Terminal Problem.',
        ],
      },
      {
        heading: 'ARP, RARP & VLANs',
        body: 'Connecting L3 IPs to L2 hardware:',
        bullets: [
          'ARP (Address Resolution Protocol): broadcasts "Who has IP X?" (FF:FF:FF:FF:FF:FF); target replies unicast with its 48-bit MAC. Results cached in OS ARP table.',
          'Gratuitous ARP: host announces its own IP→MAC mapping (detects IP conflicts / updates failover switches).',
          'VLAN (802.1Q): logically slices one physical switch into multiple isolated broadcast domains using a 4-byte VLAN tag.',
        ],
      },
    ],
    formula: 'CSMA/CD min frame: Tt ≥ 2 × Tp   ⇒   L_min = 2 × (d / v) × B',
    keyPoints: [
      'ARP Request is Broadcast (L2); ARP Reply is Unicast.',
      'Hidden Terminal Problem in Wi-Fi: A and C cannot hear each other but both collide at B — mitigated by RTS/CTS.',
      'If destination IP is in a DIFFERENT subnet, ARP resolves the Default Gateway router’s MAC (not the remote server’s MAC!).',
    ],
    qaList: [
      {
        question: 'Why does Ethernet NOT use CSMA/CD in modern full-duplex switched networks?',
        answer:
          'Modern Ethernet uses dedicated point-to-point full-duplex links into a switch, so TX and RX pairs never collide — collisions are physically impossible.',
      },
      {
        question: 'How does your laptop find the MAC address of google.com?',
        answer:
          'It never does! Your laptop sees Google’s IP is outside its local subnet, so it sends ARP only for its local router (Default Gateway). The packet reaches Google hop-by-hop with fresh MAC headers on each link.',
      },
    ],
  },
  {
    id: 'cn-ipv4-subnetting-ipv6',
    track: 'cn',
    number: '25',
    title: 'IPv4 Addressing, Subnetting, CIDR & IPv6 Essentials',
    readMin: 9,
    overview:
      'Every network engineer must be able to calculate CIDR subnets, usable host counts, broadcast addresses, and private IP ranges rapidly without guesswork.',
    sections: [
      {
        heading: 'IPv4 Structure & Private Ranges (RFC 1918)',
        body: 'IPv4 uses 32 bits (4 octets, ~4.3 billion addresses). Private ranges are non-routable on the public Internet and use NAT:',
        bullets: [
          '10.0.0.0 /8 (10.0.0.0 – 10.255.255.255 — large enterprise/cloud VPCs).',
          '172.16.0.0 /12 (172.16.0.0 – 172.31.255.255 — Docker defaults).',
          '192.168.0.0 /16 (192.168.0.0 – 192.168.255.255 — home/office LANs).',
          '127.0.0.0 /8: Loopback (localhost = 127.0.0.1). 169.254.0.0/16: Link-local / APIPA.',
        ],
      },
      {
        heading: 'CIDR (Classless Inter-Domain Routing) & Subnetting',
        body: 'A prefix /n assigns n bits to Network ID and (32 − n) bits to Host ID. Routers use Longest Prefix Match (LPM) in their forwarding tables.',
        bullets: [
          'Total IPs in /n = 2^(32 − n). Usable host IPs = 2^(32 − n) − 2 (excluding Network ID all-0s and Broadcast all-1s).',
          'Example: 192.168.1.0/26 → 6 host bits → 64 IPs per subnet (62 usable). Subnets: .0–.63, .64–.127, .128–.191, .192–.255.',
          'IP Fragmentation: IPv4 MTU default is 1500 bytes (20B header + 1480B payload); offset field is measured in 8-byte units.',
        ],
      },
      {
        heading: 'IPv6 Essentials',
        body: '128-bit hexadecimal addresses (2^128 space — virtually inexhaustible), fixed 40-byte header (faster routing, NO router fragmentation!), built-in SLAAC auto-config, mandatory IPSec support, and NDP replacing ARP.',
      },
    ],
    formula: 'Hosts in /n = 2^(32-n) - 2   |   /24 = 254 hosts   |   /25 = 126   |   /26 = 62   |   /28 = 14   |   /30 = 2',
    table: {
      title: 'IPv4 vs IPv6 Comparison',
      headers: ['Feature', 'IPv4', 'IPv6'],
      rows: [
        ['Address Size', '32-bit (dotted decimal)', '128-bit (hex groups)'],
        ['Header Size', '20–60 bytes (variable)', '40 bytes (fixed)'],
        ['Broadcast?', 'Yes', 'No (Multicast / Anycast)'],
        ['Checksum in Header?', 'Yes (recomputed every hop)', 'No (delegated to L2/L4)'],
      ],
    },
    keyPoints: [
      '0.0.0.0 means "this host / bind all interfaces" (default route 0.0.0.0/0 matches everything).',
      'Supernetting (Route Aggregation) merges contiguous subnets into one shorter CIDR prefix to shrink Internet BGP tables.',
    ],
    qaList: [
      {
        question: 'For subnet 10.20.30.130/25, what are the Network ID, Broadcast ID, and usable range?',
        answer:
          '/25 gives 128 IPs per block (.0–.127 and .128–.255). Network ID = 10.20.30.128, Broadcast = 10.20.30.255, usable hosts = 10.20.30.129 to 10.20.30.254 (126 hosts).',
      },
      {
        question: 'What is Longest Prefix Match?',
        answer:
          'If a router matches multiple CIDR routes for a destination IP (e.g., /16 and /24), it ALWAYS forwards along the most specific (longest prefix, /24) route.',
      },
    ],
  },
  {
    id: 'cn-routing-nat-icmp',
    track: 'cn',
    number: '26',
    title: 'Routing Protocols (RIP, OSPF, BGP), NAT & ICMP',
    readMin: 8,
    overview:
      'Routers build forwarding tables using distributed graph algorithms to pick optimal paths across LANs and the global Internet while NAT preserves IPv4 addresses.',
    sections: [
      {
        heading: 'Distance Vector vs Link State vs Path Vector',
        body: 'The three foundational Internet routing families:',
        bullets: [
          'RIP (Distance Vector — Bellman-Ford): shares full table with immediate neighbors; metric = hop count (max 15!). Vulnerable to Count-to-Infinity problem (mitigated by Split Horizon & Poison Reverse).',
          'OSPF (Link State — Dijkstra): floods Link-State Advertisements (LSAs) so every router builds the full topology map and runs Dijkstra locally. Fast convergence, scales cleanly inside an Autonomous System (AS).',
          'BGP (Path Vector — Inter-AS): backbone protocol connecting separate ISPs/Cloud ASes over TCP port 179. Picks routes using business policy & AS-Path (prevents loops automatically).',
        ],
      },
      {
        heading: 'NAT, PAT & ICMP',
        body: 'Supporting L3 glue protocols:',
        bullets: [
          'NAT / PAT (Port Address Translation): maps many private LAN IP:Port pairs onto one public IP using distinct ephemeral ports — powers every home Wi-Fi router!',
          'ICMP (Internet Control Message Protocol): diagnostic & error reporting — powers ping (Echo Request/Reply) and traceroute (incrementing TTL from 1 upward to capture Time Exceeded replies from each hop).',
        ],
      },
    ],
    table: {
      title: 'RIP vs OSPF vs BGP',
      headers: ['Protocol', 'Algorithm', 'Scope', 'Transport / Metric'],
      rows: [
        ['RIP', 'Distance Vector (Bellman-Ford)', 'Intra-AS (small)', 'UDP 520 / Hop count (≤15)'],
        ['OSPF', 'Link State (Dijkstra)', 'Intra-AS (enterprise)', 'Direct IP 89 / Link Cost (BW)'],
        ['BGP', 'Path Vector', 'Inter-AS (global Internet)', 'TCP 179 / Policy & AS-Path'],
      ],
    },
    keyPoints: [
      'TTL (Time To Live) decrements by 1 at each router hop; when TTL hits 0, router drops packet and sends ICMP Time Exceeded — preventing infinite routing loops!',
      'NAT breaks classic end-to-end inbound connections — requiring port forwarding, STUN/TURN, or reverse tunnels for P2P/WebRTC.',
    ],
    qaList: [
      {
        question: 'How does traceroute discover every router along the path?',
        answer:
          'It sends packets starting with TTL=1, then TTL=2, TTL=3, etc. Each router decrements TTL to 0, drops the packet, and sends back an ICMP Time Exceeded message revealing its own IP address.',
      },
      {
        question: 'What is the Count-to-Infinity problem?',
        answer:
          'In Distance Vector routing (RIP), when a link breaks, two neighbors can repeatedly exchange stale indirect hop counts incrementing toward infinity (16 in RIP). Split Horizon prevents advertising a route back out the interface it was learned from.',
      },
    ],
  },
  {
    id: 'cn-tcp-udp-congestion',
    track: 'cn',
    number: '27',
    title: 'TCP Handshake, Flow & Congestion Control, and UDP',
    readMin: 10,
    overview:
      'Transport Layer protocols deliver data straight to the right application process via Port numbers. TCP provides ordered, reliable streams; UDP provides ultra-low-latency datagrams.',
    sections: [
      {
        heading: 'TCP 3-Way Handshake & 4-Way Teardown',
        body: 'Establishing and cleanly closing a full-duplex byte stream:',
        bullets: [
          'Connect: Client → SYN(seq=x) → Server → SYN-ACK(seq=y, ack=x+1) → Client → ACK(ack=y+1).',
          'Close: FIN → ACK (half-closed) → FIN → ACK. Active closer sits in TIME_WAIT for 2×MSL (typically 60s) to catch late duplicate packets and ensure final ACK arrived.',
          'SYN Flood Attack: attacker opens millions of half-open SYNs exhausting server backlog. Defended with SYN Cookies.',
        ],
      },
      {
        heading: 'Flow Control vs Congestion Control',
        body: 'TCP sends at rate bounded by min(rwnd, cwnd):',
        bullets: [
          'Flow Control (rwnd): receiver advertises free buffer space so fast sender doesn’t overwhelm receiver.',
          'Slow Start: cwnd doubles every RTT (1 → 2 → 4 → 8 MSS) until hitting ssthresh.',
          'Congestion Avoidance (AIMD): cwnd grows linearly (+1 MSS per RTT) to probe capacity safely.',
          'Loss Reaction: 3 Duplicate ACKs (Fast Retransmit/Recovery) → halve cwnd (cwnd = cwnd/2). Severe Timeout → reset cwnd = 1 MSS (slow start). Modern Linux uses CUBIC or Google BBR.',
        ],
      },
    ],
    diagramTitle: 'TCP Congestion Window (AIMD Sawtooth)',
    diagram: `cwnd ^        /\\          /\\
     |       /  \\ 3-dup  /  \\
     |      /    \\ ACK  /    \\
     |  ___/      \\____/      \\____
     | / (SlowStart)               \\ Timeout -> drop to 1 MSS
     +--------------------------------> Time`,
    table: {
      title: 'TCP vs UDP Complete Comparison',
      headers: ['Property', 'TCP', 'UDP'],
      rows: [
        ['Connection', 'Connection-oriented (3-way)', 'Connectionless'],
        ['Reliability / Order', 'Guaranteed byte stream', 'Best-effort datagrams'],
        ['Header Overhead', '20–60 bytes', '8 bytes'],
        ['Flow / Congestion Ctrl', 'Yes (rwnd + cwnd)', 'None (app-controlled)'],
        ['Typical Apps', 'HTTP/1–2, SSH, DBs, Email', 'DNS, VoIP, Gaming, HTTP/3 (QUIC)'],
      ],
    },
    keyPoints: [
      'TCP Head-of-Line (HOL) Blocking: one dropped packet stalls delivery of ALL subsequent bytes waiting in the kernel receive buffer.',
      'Nagle’s Algorithm batches tiny writes; disable with TCP_NODELAY for low-latency gaming/APIs/real-time chat.',
    ],
    qaList: [
      {
        question: 'Why does TCP use a 3-way handshake instead of 2-way?',
        answer:
          'Both sides must verify their own Initial Sequence Numbers (ISN) and confirm bidirectional reachability. A 2-way handshake never lets the server confirm the client actually received the server’s SYN-ACK.',
      },
      {
        question: 'What is the difference between 3 Duplicate ACKs and a Timeout in TCP?',
        answer:
          '3 Duplicate ACKs mean subsequent packets are still arriving (mild loss) → Fast Retransmit halves cwnd. A Timeout means total silence (severe congestion) → cwnd resets all the way back to 1 MSS.',
      },
    ],
  },
  {
    id: 'cn-application-dns-dhcp',
    track: 'cn',
    number: '28',
    title: 'Application Layer: DNS, DHCP, Email, FTP & SSH',
    readMin: 8,
    overview:
      'Application protocols define the human-readable and binary rules powering web browsing, IP assignment, email delivery, and secure remote administration.',
    sections: [
      {
        heading: 'DNS (Domain Name System — Port 53)',
        body: 'Distributed hierarchical phonebook mapping domain names to IP addresses. Uses UDP for fast queries (<512B/EDNS) and TCP for zone transfers / large DNSSEC responses.',
        bullets: [
          'Lookup chain: Browser cache → OS /etc/hosts → Recursive Resolver (ISP / 1.1.1.1 / 8.8.8.8) → Root Server (.) → TLD (.com) → Authoritative Nameserver → returns IP cached for TTL seconds.',
          'Key Records: A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail server), TXT (SPF/DKIM/verification), NS (delegated nameserver).',
        ],
      },
      {
        heading: 'DHCP (DORA Flow — Ports 67/68 UDP)',
        body: 'Automatically leases IP address, subnet mask, default gateway, and DNS server to joining devices in 4 steps: Discover (broadcast) → Offer → Request → Acknowledge (DORA).',
      },
      {
        heading: 'Email, File Transfer & Remote Login',
        body: 'Know exact roles and ports:',
        bullets: [
          'SMTP (25 / 587 TLS): PUSH protocol for sending email client→server and server→server.',
          'IMAP (143 / 993): PULL/sync mail across multiple devices keeping folders on server. POP3 (110 / 995): downloads & typically deletes from server.',
          'FTP (20 data / 21 control): legacy plaintext transfer (use SFTP over SSH port 22 instead!).',
          'SSH (22): encrypted remote shell using public-key auth + symmetric session encryption.',
        ],
      },
    ],
    diagramTitle: 'Iterative DNS Resolution',
    diagram: `Client ---> Recursive Resolver (8.8.8.8)
                  |-- 1. Ask Root (.)      -> "Ask .com TLD"
                  |-- 2. Ask TLD (.com)    -> "Ask ns1.example.com"
                  |-- 3. Ask Authoritative -> "93.184.216.34 (TTL 300s)"
Client <--- Returns IP + caches for TTL`,
    keyPoints: [
      'A CNAME cannot coexist with other records at the zone apex (root domain like example.com) — CDNs solve this with ALIAS/ANAME flattening.',
      'DNS TTL controls the balance between lookup speed / low load (high TTL) and fast failover/blue-green switchover (low TTL).',
    ],
    qaList: [
      {
        question: 'Why does DNS mostly use UDP instead of TCP?',
        answer:
          'Most DNS lookups fit inside one tiny request/response packet. Skipping TCP’s 3-way handshake cuts lookup latency dramatically and reduces server connection state.',
      },
      {
        question: 'Difference between Iterative and Recursive DNS queries?',
        answer:
          'In Recursive (client → ISP resolver), the resolver does all the work and returns the final answer. In Iterative (resolver → root/TLD), each server replies with a referral pointing to the next server closer to the authority.',
      },
    ],
  },
  {
    id: 'cn-http-tls-security',
    track: 'cn',
    number: '29',
    title: 'HTTP/1–3 (QUIC), TLS 1.3, REST/gRPC/WebSockets & Web Security',
    readMin: 9,
    overview:
      'Modern APIs and web apps rely on HTTP evolution, TLS 1.3 encryption, stateful vs stateless auth (Cookies/JWT), and browser security boundaries (CORS/CSRF/XSS).',
    sections: [
      {
        heading: 'HTTP/1.1 → HTTP/2 → HTTP/3 (QUIC)',
        body: 'Each major upgrade eliminated a key latency bottleneck:',
        bullets: [
          'HTTP/1.1 (TCP): text headers, persistent Keep-Alive connections, but strict request serialization causes HTTP Head-of-Line blocking (browsers open 6 parallel TCP sockets).',
          'HTTP/2 (TCP): binary framing, HPACK header compression, multiplexed streams over 1 TCP connection (still suffers TCP-level HOL blocking if 1 packet drops).',
          'HTTP/3 (QUIC over UDP): independent multiplexed streams with built-in TLS 1.3, 0-RTT/1-RTT handshake, ZERO TCP HOL blocking, and seamless Wi-Fi ↔ 5G connection migration (Connection ID!).',
        ],
      },
      {
        heading: 'HTTPS / TLS 1.3 Handshake',
        body: 'Combines Asymmetric Crypto (secure key exchange + server X.509 certificate verification signed by a trusted CA) with fast Symmetric Crypto (AES-256-GCM / ChaCha20-Poly1305) for bulk payload encryption. TLS 1.3 trims handshake to 1 RTT (and 0-RTT resumption) with mandatory Forward Secrecy (ECDHE).',
      },
      {
        heading: 'Cookies, Sessions, JWT & CORS',
        body: 'Authentication & browser safety essentials:',
        bullets: [
          'Session Cookie: server stores session in Redis; browser sends random opaque ID (`HttpOnly`, `Secure`, `SameSite=Lax/Strict`). Instant revocation!',
          'JWT (Header.Payload.Signature): signed stateless token — scales effortlessly across services; HARD to revoke before expiry (use short TTL + refresh tokens).',
          'CORS: browser Same-Origin Policy enforcement using `Access-Control-Allow-Origin` and `OPTIONS` preflight requests. Note: Postman/curl ignore CORS!',
        ],
      },
    ],
    table: {
      title: 'REST vs GraphQL vs gRPC vs WebSockets',
      headers: ['Protocol', 'Payload / Transport', 'Direction', 'Best Fit'],
      rows: [
        ['REST', 'JSON over HTTP/1–3', 'Req / Res', 'Public APIs, broad compatibility'],
        ['GraphQL', 'JSON over HTTP POST', 'Client-shaped query', 'Complex dashboards, BFF layer'],
        ['gRPC', 'Protobuf over HTTP/2', 'Unary + streaming', 'Internal microservices, low latency'],
        ['WebSocket', 'Text/Binary over TCP', 'Full-duplex persistent', 'Chat, live scores, collab editors'],
      ],
    },
    keyPoints: [
      'HTTP Status Codes: 200 OK, 201 Created, 204 No Content, 301 Permanent / 302 Temp Redirect, 400 Bad Req, 401 Unauthenticated, 403 Forbidden, 404 Not Found, 409 Conflict, 429 Too Many Req, 500 Server Err, 502 Bad Gateway, 503 Unavailable, 504 Gateway Timeout.',
      'Idempotent HTTP methods: GET, PUT, DELETE, HEAD, OPTIONS (POST is NOT idempotent unless you send an Idempotency-Key header!).',
    ],
    qaList: [
      {
        question: 'Difference between 401 Unauthorized and 403 Forbidden?',
        answer:
          '401 means Unauthenticated ("Who are you? Log in first."). 403 means Authenticated but lacking permission ("I know who you are, but you cannot access this admin resource.").',
      },
      {
        question: 'Why does HTTPS use both Asymmetric and Symmetric encryption?',
        answer:
          'Asymmetric crypto (RSA/ECDHE) solves key distribution safely over an untrusted network, while Symmetric crypto (AES-GCM) is ~100× faster for encrypting megabytes of actual web traffic.',
      },
    ],
  },
  {
    id: 'cn-proxies-lb-cdn-url',
    track: 'cn',
    number: '30',
    title: 'Load Balancers, Proxies, CDNs & "What Happens When You Type a URL?"',
    readMin: 8,
    overview:
      'Production infrastructure chains Anycast DNS, edge CDNs, reverse proxies, firewalls, and L4/L7 load balancers together. This chapter ties every single networking layer into one crisp end-to-end interview walkthrough.',
    sections: [
      {
        heading: 'Forward Proxy vs Reverse Proxy vs L4/L7 Load Balancer',
        body: 'Know exact placement and responsibilities:',
        bullets: [
          'Forward Proxy: sits in front of CLIENTS (hides client IP, corporate filtering, VPN gateway).',
          'Reverse Proxy (Nginx, Envoy, Cloudflare): sits in front of SERVERS (TLS termination, compression, caching, rate limiting, DDoS shielding).',
          'L4 Load Balancer: routes purely on IP + TCP/UDP port (ultra-fast packet forwarding, no HTTP parsing).',
          'L7 Load Balancer: parses HTTP URL, method, cookies, headers for smart routing (/api → backend, /img → media cluster).',
          'Algorithms: Round Robin, Weighted RR, Least Connections (best for mixed request durations!), IP Hash (sticky sessions).',
        ],
      },
      {
        heading: 'End-to-End: What Happens When You Type https://example.com?',
        body: 'Master all 8 steps smoothly in any interview:',
        bullets: [
          '1. URL parsed → HSTS check upgrades HTTP to HTTPS automatically.',
          '2. DNS Resolution (Cache → Resolver → Root → TLD → Auth) returns edge CDN IP.',
          '3. ARP resolves local Default Gateway MAC (if not cached).',
          '4. TCP 3-Way Handshake (or QUIC/TLS 1.3 combined for HTTP/3).',
          '5. TLS 1.3 Handshake validates X.509 cert & negotiates symmetric session keys.',
          '6. Browser sends encrypted HTTP GET / request (with cookies/headers).',
          '7. CDN / Reverse Proxy / L7 Load Balancer routes to app server → DB/Redis → returns HTTP 200 HTML.',
          '8. Browser parses HTML → DOM + CSSOM → Render Tree → JS execution → fetches subresources → paints pixels!',
        ],
      },
    ],
    diagramTitle: 'Production Edge-to-Origin Traffic Flow',
    diagram: `User --> [ Anycast DNS ] --> [ CDN Edge / WAF ] --> [ L4/L7 Load Balancer ]
                                                          |        |
                                                   [ App Pod 1 ] [ App Pod 2 ]
                                                          \\        /
                                                      [ Redis / Primary DB ]`,
    keyPoints: [
      'Health checks continuously probe backend /healthz endpoints and eject crashed nodes automatically.',
      'Push CDN: origin uploads files proactively (good for big predictable assets). Pull CDN: edge fetches lazily on first miss & caches with TTL (Cloudflare/CloudFront default).',
    ],
    qaList: [
      {
        question: 'When would you put an L4 Load Balancer in front of L7 Load Balancers?',
        answer:
          'At massive scale (millions of RPS), L4 distributes raw TCP flows horizontally across a fleet of L7 proxies (like Envoy/Nginx) that handle TLS termination and rich HTTP path routing without any single bottleneck.',
      },
      {
        question: 'Why does Least Connections outperform Round Robin for real APIs?',
        answer:
          'Round Robin assumes every request takes identical work. If Server A gets stuck running heavy report exports while Server B serves fast cached JSON, Least Connections naturally routes new traffic to the freer Server B.',
      },
    ],
  },
];
