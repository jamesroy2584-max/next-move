/* Next Move field guides, part 18 (v83): Home tech. Wi-Fi, network basics, router safety, computers, printers,
   smart plugs, cables, and surge protection. Plain words, no jargon without a translation. */
(() => {
const FCCSPD = ["FCC: Broadband speed guide (Mbps by activity)", "https://www.fcc.gov/consumers/guides/broadband-speed-guide"];
const FCCHH = ["FCC: Household broadband guide", "https://www.fcc.gov/consumers/guides/household-broadband-guide"];
const FCCHOME = ["FCC: Broadband service for the home, a consumer's guide", "https://www.fcc.gov/research-reports/guides/broadband-service-home-consumers-guide"];
const NGPLACE = ["NETGEAR: Best router placement", "https://www.netgear.com/hub/wifi/routers/best-wifi-router-location/"];
const TPPLACE = ["TP-Link: Where to place your Wi-Fi router", "https://www.tp-link.com/us/blog/2480/"];
const EPBPLACE = ["EPB: The best (and worst) places to put a router", "https://epb.com/get-connected/gig-internet/the-best-place-to-put-your-router/"];
const RHEXT = ["RouterHaus: Extender vs mesh vs access point", "https://www.routerhaus.com/assets/blog/extender-vs-mesh-vs-access-point"];
const RHMOCA = ["RouterHaus: MoCA vs powerline vs wireless bridge", "https://www.routerhaus.com/assets/blog/moca-vs-powerline-vs-wireless-bridge"];
const CISAHOME = ["CISA: Home network security", "https://www.cisa.gov/news-events/news/home-network-security"];
const CISAWIFI = ["CISA: Securing your home Wi-Fi (minimum steps)", "https://www.cisa.gov/audiences/high-risk-communities/projectupskill/module5"];
const FTCWIFI = ["FTC: How to secure your home Wi-Fi network", "https://consumer.ftc.gov/articles/how-secure-your-home-wi-fi-network"];
const FTCIOT = ["FTC: Securing your internet-connected devices at home", "https://consumer.ftc.gov/articles/securing-your-internet-connected-devices-home"];
const CISAPW = ["CISA: Use strong passwords (16+ characters, password manager)", "https://www.cisa.gov/secure-our-world/use-strong-passwords"];
const CISAMFA = ["CISA: Turn on MFA", "https://www.cisa.gov/secure-our-world/turn-mfa"];
const CISABK = ["CISA: Data backup options and the 3-2-1 rule (PDF)", "https://www.cisa.gov/sites/default/files/publications/data_backup_options.pdf"];
const MSPERF = ["Microsoft: Tips to improve PC performance in Windows", "https://support.microsoft.com/en-us/windows/experience/performance-optimization/tips-to-improve-pc-performance-in-windows"];
const MSSTART = ["Microsoft: Take control of your Windows startup apps", "https://www.microsoft.com/en-us/windows/learning-center/take-control-of-windows-startup"];
const HPOFF = ["HP Support: Printer is offline or unavailable", "https://support.hp.com/us-en/document/ish_2026537-1681507-16"];
const HPFAQ = ["HP: Printer troubleshooting quick fixes", "https://www.hp.com/us-en/tech-takes/printers/troubleshooting/printer-troubleshooting-common-problems-quick-fixes.html"];
const CFDNS = ["Cloudflare Learning Center: What is DNS?", "https://www.cloudflare.com/learning/dns/what-is-dns/"];
const USBIF = ["USB-IF: USB-C cable logos (60W or 240W)", "https://www.usb.org/cable_connector"];
const READYPWR = ["Ready.gov: Power outages (unplug to avoid surges)", "https://www.ready.gov/power-outages"];
const SURGE = ["Snohomish PUD: Surge protection specs (UL 1449, 330 V)", "https://www.snopud.com/outages-safety/staying-safe/at-home/surge-protection/"];
const EATON = ["Eaton: Surge protection explained (joules, let-through voltage)", "https://www.eaton.com/us/en-us/products/backup-power-ups-surge-it-power-distribution/surge-protection/surge-protection-explained.html"];

const P = (o) => ({ kw: o.kw || [] });

window.GUIDES = window.GUIDES || [];
window.GUIDES.push(
{
  id: "wifispot", grp: "tech", title: "Max Out Your Wi-Fi: Router Placement", short: "Free fix: move the box", mins: 15, e: 1,
  voice: "Most weak Wi-Fi is a router stuck in a closet, on the floor, or behind the TV. Moving it is free and often the whole fix.",
  callouts: ["Central, as close to the middle of the house as the cable allows.", "Up high: 5 to 7 feet, on a shelf.", "Out in the open, not in a cabinet.", "Away from the microwave, fridge, and metal."],
  steps: [
    "Find where the router is now. Closet, cabinet, floor, behind the TV, or kitchen? Those spots cause most weak-Wi-Fi complaints.",
    "Pick a new spot near the middle of the house, or between the rooms you use most (recliner, desk, TV).",
    "Raise it. A shelf or the top of a bookcase, about 5 to 7 feet up. Wi-Fi spreads out and a little downward, so a router on the floor sends signal into the floor.",
    "Leave it in the open. No cabinets, no drawers, no wedging it behind the TV.",
    "Keep it a few feet from the microwave, fridge, metal shelves, mirrors, and fish tanks. Metal and water block signal. A running microwave drowns out 2.4 GHz.",
    "Antennas? Point one straight up and one sideways.",
    "Restart it in the new spot, then run a speed test in your worst room. Write the number in the task notes so you can compare.",
    "Still weak in one far room or the shop? Open the 'Dead Zones' guide."
  ],
  shortcut: "Middle of the house, up high, out in the open, away from the kitchen.",
  cheese: "A longer coax or fiber jumper cable from the internet company, or a long network cable, lets you move the router without moving the wall jack. Ask them for one; some don't charge for it.",
  avoid: ["Don't hide it in a cabinet because it's ugly. It costs you half the signal.", "Don't put it on the floor in a corner.", "Don't buy new gear before trying a new spot."],
  sources: [NGPLACE, TPPLACE, EPBPLACE],
  m: P({ kw: ["wifi", "wi-fi", "weak wifi", "slow wifi", "wifi signal", "router placement", "move the router", "wifi range", "boost wifi"] })
},
{
  id: "wifidead", grp: "tech", title: "Dead Zones: Mesh, Extender, or a Wire", short: "Get Wi-Fi to the far room, porch, or shop", mins: 20, e: 2,
  voice: "A cable beats every gadget. If you can't run one, here's the order to try.",
  callouts: ["Best: a network cable to a second access point.", "Coax already in the wall? Coax (MoCA) adapters.", "No cables: a mesh kit.", "Last resort: a plug-in extender."],
  steps: [
    "Try the 'Router Placement' guide first. Moving the box fixes more dead zones than buying stuff does.",
    "Can you run a network cable (Ethernet) to the weak spot? Then put a second access point or mesh unit there. This is the best option; Ethernet runs up to 328 feet.",
    "No cable, but a TV coax jack in both rooms and no satellite TV on that line? Coax adapters (called MoCA) turn that coax into a network wire. Very steady.",
    "No coax? Try powerline adapters, which send data through the house wiring. Results vary a lot by house. Plug them straight into the wall, not a power strip, and buy them somewhere with an easy return.",
    "No wires at all? Use a mesh kit: two or three units that work as one network with one name. Put the second unit about halfway, where it still gets a strong signal.",
    "A plug-in extender is the budget fix. It often cuts speed about in half and may show up as a second network name. It's fine for one TV or a thermostat.",
    "Detached shop or barn with a clear view from the house? An outdoor point-to-point wireless bridge can reach hundreds of feet.",
    "Test speed in the weak spot before and after. Keep whatever actually wins."
  ],
  shortcut: "Cable, then coax, then mesh, then powerline, then an extender.",
  cheese: "If you have an old router, many can switch to 'access point mode.' Run a cable to it and it becomes a free second hotspot.",
  avoid: ["Don't put the extender or mesh unit in the dead zone itself. Put it halfway, where signal is still good.", "Don't plug powerline adapters into surge strips or battery backups.", "Don't mix brands of mesh units and expect them to cooperate."],
  sources: [RHEXT, RHMOCA, TPPLACE],
  m: P({ kw: ["dead zone", "wifi dead zone", "mesh", "mesh wifi", "extender", "wifi extender", "powerline", "moca", "wifi in the shop", "wifi in the garage", "wifi on the porch"] })
},
{
  id: "netdown", grp: "tech", title: "Internet's Down: The Fix Ladder", short: "In order, from easiest to calling them", mins: 10, e: 1,
  voice: "Work the ladder from the bottom. Most outages end at step three.",
  callouts: ["One device or everything?", "Unplug modem and router, wait 30 seconds.", "Modem first, wait for solid lights, then router.", "Check the outage map on your phone's data."],
  steps: [
    "One device or everything? If only one, restart that device and toggle its Wi-Fi off and on. If everything is down, keep going.",
    "Look at the boxes. Lights off? Check the power strip and plugs. Cables loose? Push them in until they click.",
    "Unplug the power from the modem and the router (or the one combo box). Wait a full 30 seconds.",
    "Plug in the modem first. Wait until its internet or online light is solid. That can take 2 to 5 minutes.",
    "Then plug in the router. Give it 2 more minutes before you test.",
    "Still down? Turn Wi-Fi off on your phone and use cell data to check your provider's outage page or app. Storms knock lines out; if it's an outage, there's nothing to fix at home.",
    "No outage listed? Call or chat with the provider. Tell them what the modem lights are doing and that you already restarted it. That skips half the script.",
    "Write down the date, the rep's name, and a ticket number in the task notes."
  ],
  shortcut: "Unplug both, 30 seconds, modem first, router second, then check the outage map.",
  cheese: "Label the modem and router with masking tape: 'MODEM: plug in FIRST' and 'ROUTER: second.' Future you, foggy at 9 PM, will be grateful.",
  avoid: ["Don't press the tiny reset hole. That erases your settings and Wi-Fi name. Restarting means unplugging.", "Don't keep cycling power every minute. Give it the full wait.", "Don't unplug during a firmware update (blinking lights after an update notice)."],
  sources: [FCCHOME, CISAHOME],
  m: P({ kw: ["internet down", "internet is down", "internet out", "no internet", "wifi not working", "wifi down", "restart router", "reboot router", "restart modem", "power cycle"] })
},
{
  id: "netbasic", grp: "tech", title: "How Your Home Network Works", short: "Modem, router, Wi-Fi, and DNS in plain words", mins: 10, e: 1,
  voice: "Five pieces, one picture. Once you see it, the troubleshooting makes sense.",
  callouts: ["Modem: talks to the outside line.", "Router: makes your home network and Wi-Fi.", "Devices each get a local address.", "DNS: the internet's phone book."],
  steps: [
    "The line: fiber, cable, DSL, fixed wireless, or satellite brings the internet to the house.",
    "The modem translates that line into regular internet. One cable in from outside, one cable out to the router. Sometimes the modem and router are one box, often called a gateway.",
    "The router builds your home network. It hands each device a local address (an IP address, like a house number on your street) and broadcasts Wi-Fi.",
    "Wi-Fi bands: 2.4 GHz reaches farther and goes through walls better but is slower and more crowded. 5 GHz (and newer 6 GHz) is faster but shorter range. Most routers do both under one name and steer devices.",
    "DNS is the internet's phone book. You type a site name; DNS looks up the number where that site lives. When 'internet works but sites won't load,' DNS is a common suspect.",
    "Speed is measured in megabits per second (Mbps). Your plan's number is shared by everything in the house at once.",
    "A wired cable (Ethernet) is faster and steadier than Wi-Fi. Good for the TV, console, or desktop if one is near the router.",
    "Your router has its own settings page or app. That's where the Wi-Fi name, password, and security live. See 'Lock Down Your Router.'"
  ],
  shortcut: "Line to modem to router to Wi-Fi to your stuff. DNS turns names into numbers.",
  cheese: "Draw it once on an index card and tape it near the router: line, modem, router, Wi-Fi name. It's also the card a tech will ask about on the phone.",
  avoid: ["Don't confuse megabits (Mbps, internet speed) with megabytes (MB, file size). 8 bits make a byte.", "Don't assume a faster plan fixes weak Wi-Fi in one room. That's placement, not plan."],
  sources: [FCCHOME, CFDNS, FCCSPD],
  m: P({ kw: ["how wifi works", "home network", "network basics", "what is a router", "what is a modem", "modem vs router", "what is dns", "ip address", "2.4 vs 5", "learn networking"] })
},
{
  id: "netspeed", grp: "tech", title: "Speed Test and What You Actually Need", short: "Stop paying for speed you don't use", mins: 10, e: 1,
  voice: "Most households pay for more speed than they use. Here's how to check.",
  callouts: ["Test next to the router, then in your worst room.", "Download speed matters most.", "HD stream: 5 to 8 Mbps each.", "4K stream: about 25 Mbps each."],
  steps: [
    "Run a speed test on a phone or laptop standing near the router. Then run one in your worst room. Write both numbers down.",
    "Near-router number much lower than your plan? Restart the modem and router and test again. Still low? Call the provider; that's on them.",
    "Near-router fine but far room bad? That's Wi-Fi reach. See the placement and dead zone guides.",
    "Rough needs per activity, from the FCC: email and browsing about 1 Mbps, HD streaming 5 to 8, 4K streaming 25, online gaming 4, HD video calls about 6.",
    "Add up what runs at the same time. Two 4K TVs plus a game download is a lot more than one person browsing.",
    "Gaming lag is usually latency (ping) and Wi-Fi, not plan speed. A cable to the console helps more than a bigger plan.",
    "If your use is light, ask the provider for a cheaper tier. The 'Lower Your Bills' guide has the call script."
  ],
  shortcut: "Test by the router and in the bad room. Low by the router: call them. Low only far away: fix Wi-Fi.",
  cheese: "Run the test three times at different times of day and keep the middle number. Evenings are slower on busy lines.",
  avoid: ["Don't upgrade your plan to fix a Wi-Fi reach problem.", "Don't test while a game or update is downloading."],
  sources: [FCCSPD, FCCHH, FCCHOME],
  m: P({ kw: ["speed test", "internet speed", "how much speed", "mbps", "internet plan", "slow internet"] })
},
{
  id: "netsafe", grp: "tech", title: "Lock Down Your Router", short: "Six settings, about 20 minutes, once", mins: 20, e: 2,
  voice: "The router is the front door for every device in the house. Most are still on factory settings.",
  callouts: ["Change the admin password (not just Wi-Fi).", "WPA3 or WPA2 (AES) security.", "Turn on automatic updates.", "Guest network for visitors and smart gadgets."],
  steps: [
    "Find your router's app or settings page. The sticker on the router usually lists the address or app name.",
    "Change the admin password. That's the login for the settings, not the Wi-Fi password. Factory ones are often public.",
    "Set Wi-Fi security to WPA3 Personal, or WPA2 Personal (AES) if your older gadgets need it. If you only see WEP or WPA, update the router; if that doesn't add WPA2 or WPA3, it's time for a new one.",
    "Give the Wi-Fi a new name with nothing personal in it (no last name or address) and a long password. A passphrase of 5 to 7 random words, 16+ characters, is strong and typeable.",
    "Turn on automatic firmware updates, or check for updates now.",
    "Turn off remote management, WPS (the push-button connect), and UPnP, unless a game or device you use needs it.",
    "Turn on the guest network with its own password. Put visitors and smart plugs, cameras, and TVs on it when all they need is internet.",
    "Log out of the settings when done. Write the new passwords in your password manager."
  ],
  shortcut: "New admin password, WPA3 or WPA2, auto updates, remote management off, guest network on.",
  cheese: "Write the Wi-Fi name and password on a card inside a kitchen cabinet door. Guests get the card; the admin password stays in your password manager.",
  avoid: ["Don't leave the admin login on the factory default.", "Don't use your name or address as the network name.", "Don't use the same password for admin and Wi-Fi."],
  sources: [CISAWIFI, FTCWIFI, CISAHOME],
  m: P({ kw: ["router security", "secure router", "secure wifi", "wifi password", "change wifi password", "router password", "guest network", "wpa3", "wpa2"] })
},
{
  id: "techpw", grp: "tech", title: "Passwords and Two-Step Login", short: "One manager, one strong passphrase, MFA on the big ones", mins: 30, e: 2,
  voice: "You only have to remember one password. The manager remembers the rest.",
  callouts: ["Password manager: remembers all of them.", "One long passphrase to unlock it.", "Two-step login (MFA) on email and bank first.", "Save the recovery codes on paper."],
  steps: [
    "Pick a password manager. Your phone or browser has one built in, or use a well-reviewed app with lots of users.",
    "Make one master passphrase: 5 to 7 unrelated words, 16+ characters. This is the one you memorize. Write it on paper and keep it somewhere safe at home until it sticks.",
    "Start with five accounts: email, bank, phone carrier, Amazon-type shopping, and the health portal. Let the manager make a new random password for each.",
    "Turn on two-step login (multifactor authentication, MFA) for those same five. An authenticator app or a security key is stronger than text codes, but text codes beat nothing.",
    "Email goes first, always. Whoever has your email can reset everything else.",
    "Save the backup recovery codes each site gives you. Print them or write them down and keep them with your important papers.",
    "Do five more accounts whenever you log in to one anyway. No marathon needed.",
    "Share access with your partner or a trusted person through the manager's sharing feature, not by text."
  ],
  shortcut: "Manager plus one passphrase. MFA on email first, then bank.",
  cheese: "Use the 'when I log in anyway' rule. Every time you sign in to an old account, let the manager swap in a new password. It's done in a year without trying.",
  avoid: ["Don't reuse passwords. One leak opens every account.", "Don't keep passwords in a phone note or a file called passwords.", "Don't read a login code to anyone who calls you. That's a scam every time."],
  sources: [CISAPW, CISAMFA],
  m: P({ kw: ["password manager", "passwords", "strong password", "two factor", "2fa", "mfa", "two-step", "hacked account", "recovery codes", "passkey"] })
},
{
  id: "techbak", grp: "tech", title: "Back Up Photos and Files", short: "The 3-2-1 rule, set once, runs itself", mins: 30, e: 2,
  voice: "Drives die without warning. The only question is whether there's a copy.",
  callouts: ["3 copies: the original plus 2 backups.", "2 kinds of storage: drive and cloud.", "1 copy away from the house.", "Test it: restore one file."],
  steps: [
    "List what you'd hate to lose: photos, tax papers, medical records, project plans, game saves.",
    "Turn on automatic cloud backup for your phone's photos. That's one copy off-site.",
    "Buy an external drive bigger than what you're backing up. Set the computer's built-in backup tool to run on it automatically.",
    "That's 3-2-1: the original, a drive at home, and the cloud. Two kinds of storage, one away from the house.",
    "Test it: delete a junk file, then restore it from the backup. A backup you've never restored from is a guess.",
    "Keep the external drive unplugged when it isn't backing up, or at least away from the computer, so a storm surge or ransomware can't hit both.",
    "Put a monthly reminder: 'Plug in backup drive.'",
    "Next Move's own list: use its Back up button, which saves a file. Put that file in the same cloud folder."
  ],
  shortcut: "Phone photos to the cloud, computer to an external drive, test one restore.",
  cheese: "Put a sticky note on the drive with the date of the last backup. A glance tells you if it's been too long.",
  avoid: ["Don't count a synced folder as your only backup. Delete on one, delete on all.", "Don't keep the only backup drive plugged into the same power strip as the computer.", "Don't wait for the drive to start clicking."],
  sources: [CISABK],
  m: P({ kw: ["back up photos", "photo backup", "back up computer", "back up files", "external drive", "cloud backup", "3-2-1", "lost photos"] })
},
{
  id: "pcslow", grp: "tech", title: "Slow Computer: Fix It in Order", short: "Restart, updates, startup apps, space", mins: 30, e: 2,
  voice: "Before you buy a new one, try these in order. Most slow computers are just carrying too much.",
  callouts: ["Restart, really restart.", "Install updates.", "Turn off startup apps you don't need.", "Free up storage space."],
  steps: [
    "Restart it. Not sleep, not lid closed: Start, Power, Restart. Then open only what you need.",
    "Install updates: Windows Update or the Mac's Software Update. Restart again after.",
    "Turn off startup apps. On Windows press Ctrl + Shift + Esc, choose Startup apps, and disable the High impact ones you recognize and don't need right away. Leave security software and drivers alone.",
    "Uninstall programs you don't use.",
    "Free up space. On Windows: Settings, System, Storage, Temporary files. Aim to keep at least 10 to 20 percent of the drive free.",
    "Run a virus scan with the built-in security app.",
    "Close extra browser tabs. Each one eats memory.",
    "Still slow and 7+ years old, or the drive is the old spinning kind? An upgrade to a solid-state drive (SSD) or more memory may be cheaper than a new machine. Get a quote."
  ],
  shortcut: "Restart, update, disable startup apps, clear space, scan.",
  cheese: "In Task Manager, sort by Memory and CPU while it's slow. The top line is usually the culprit, and it's often a browser with 40 tabs.",
  avoid: ["Don't install 'PC cleaner' or 'speed booster' apps from ads. Many are junk or worse.", "Don't end Windows system processes in Task Manager.", "Don't call a number from a pop-up that says your computer is infected. That's a scam."],
  sources: [MSPERF, MSSTART],
  m: P({ kw: ["slow computer", "slow laptop", "computer slow", "laptop slow", "pc slow", "computer frozen", "speed up computer", "startup apps"] })
},
{
  id: "printer", grp: "tech", title: "Printer Won't Print", short: "Offline, stuck, or missing", mins: 15, e: 1,
  voice: "Printers are the most dramatic devices in the house. Here's the calm-down routine.",
  callouts: ["Power off printer, restart computer and router.", "Same Wi-Fi network as the computer.", "Clear the print queue.", "Uncheck 'Use Printer Offline.'"],
  steps: [
    "Check the obvious: paper, ink or toner, a blinking error light, a jam.",
    "Turn the printer off and unplug it. Restart the computer. Restart the router if Wi-Fi's been flaky. Plug the printer back in.",
    "Make sure the printer and computer are on the same Wi-Fi network. Printers often fall back to a different network or lose Wi-Fi after a router change.",
    "On Windows: Settings, Bluetooth & devices, Printers & scanners. Open the print queue, cancel all stuck documents, and make sure 'Use Printer Offline' is unchecked.",
    "Set the right printer as default. Duplicate names? Pick the one that says idle or online.",
    "Still nothing? Remove the printer there and add it again.",
    "Run the maker's own app or diagnostic tool; most have a 'diagnose and fix' button.",
    "Rarely print? Run a test page once a month so the ink doesn't dry out."
  ],
  shortcut: "Restart all three, same network, clear the queue, uncheck offline.",
  cheese: "Need one page now? Email it to the library or a store copy center, or plug in by USB cable. Fix the Wi-Fi printer tomorrow.",
  avoid: ["Don't download printer 'support' software from ads. Use the maker's site.", "Don't call a 'printer help' number from a search ad. Many are scams."],
  sources: [HPOFF, HPFAQ],
  m: P({ kw: ["printer", "printer offline", "printer not working", "won't print", "can't print", "print queue", "printer jam"] })
},
{
  id: "smartplug", grp: "tech", title: "Smart Plugs and Gadgets That Won't Connect", short: "It's almost always the 2.4 GHz thing", mins: 15, e: 1,
  voice: "Cheap smart gadgets only speak the older 2.4 GHz Wi-Fi. Your phone is probably on 5 GHz. That's the whole fight.",
  callouts: ["Put the gadget in pairing mode (fast blink).", "Set it up next to the router.", "Phone on 2.4 GHz during setup.", "Then move it to its real spot."],
  steps: [
    "Check the box: most smart plugs, bulbs, and cameras say 2.4 GHz only.",
    "Put the gadget in pairing mode, usually by holding its button until the light blinks fast. Hold 5 to 10 seconds to reset if it was set up before.",
    "Plug it in near the router and stand next to it with your phone.",
    "Turn off any VPN on your phone during setup. Allow the app Bluetooth and local network access if it asks.",
    "If the router uses one name for both bands, it may steer your phone to 5 GHz. In the router app, turn off 'smart connect' or 'band steering' for a few minutes, or temporarily turn off 5 GHz.",
    "Run setup again. When it works, turn the setting back on. The gadget stays on 2.4 GHz.",
    "Move it to where it lives. Drops offline later? That's signal reach; see the placement guide.",
    "Put smart gadgets on the guest network when the app allows it. They don't need to see your computer."
  ],
  shortcut: "Pairing mode, next to the router, phone on 2.4 GHz, then move it.",
  cheese: "Set up gadgets one at a time. Powering five at once and pairing them in a row is how you end up with two named 'Plug 3.'",
  avoid: ["Don't keep buying new plugs. It's the network setting, not the plug.", "Don't leave 5 GHz turned off afterward; everything else slows down."],
  sources: [FTCIOT, CISAWIFI],
  m: P({ kw: ["smart plug", "smart bulb", "smart home", "won't connect", "2.4 ghz", "band steering", "smart camera", "doorbell camera"] })
},
{
  id: "cables", grp: "tech", title: "Cables and Ports Decoder", short: "Which plug is which, and which cable to buy", mins: 10, e: 1,
  voice: "Half the junk drawer is cables nobody can identify. Here's the cheat sheet.",
  callouts: ["USB-C: small oval, both ways up.", "HDMI: flat, wide, TV and console.", "Ethernet: phone-jack-looking, clicks in.", "Coax: round, screws on."],
  steps: [
    "USB-C: small, oval, plugs in either way. Phones, laptops, controllers, new chargers. Not all USB-C cables are equal: certified ones are labeled 60W or 240W for charging power. Buy 240W for laptops.",
    "USB-A: the old flat rectangle that never goes in right the first time. Still on chargers and computers.",
    "Lightning and micro-USB: older phone and gadget plugs. Keep one each if you still own the devices.",
    "HDMI: flat and wide, with slanted corners. TV, console, streaming stick. For 4K at high frame rates, buy one labeled Ultra High Speed.",
    "Ethernet: looks like a fat phone jack and clicks in. Cat 5e or Cat 6 is plenty for home internet, up to 328 feet.",
    "Coax: round, screws on, from the wall to the cable modem or TV.",
    "Label both ends with masking tape when you plug something in: 'TV', 'modem', 'router'.",
    "Sort the junk drawer: keep one of each type you use, recycle the rest at an electronics drop-off."
  ],
  shortcut: "Oval is USB-C, wide flat is HDMI, clicky is Ethernet, screw-on is coax.",
  cheese: "Toilet paper tubes or zip bags labeled by cable type turn the junk drawer into a 30-second grab.",
  avoid: ["Don't charge a laptop on a random thin USB-C cable; it may charge slowly or not at all.", "Don't pay extra for gold-plated or 'audiophile' HDMI. Certified and correct length is what matters.", "Don't toss cables in the trash. Recycle them."],
  sources: [USBIF, FCCHOME],
  m: P({ kw: ["usb-c", "usb c", "hdmi", "ethernet cable", "which cable", "cable drawer", "junk drawer cables", "charger cable", "coax"] })
},
{
  id: "surge", grp: "tech", title: "Surge Protectors and Battery Backup", short: "Storms vs. your electronics", mins: 15, e: 1,
  voice: "Not every power strip is a surge protector. And none of them stop a direct lightning hit.",
  callouts: ["UL 1449 on the label, or it's just a strip.", "330 V let-through is best; lower is better.", "1,000+ joules for computers and TVs.", "Battery backup (UPS) for router and modem."],
  steps: [
    "Look at the label. A real surge protector says UL 1449. A plain power strip only adds outlets.",
    "Check the let-through (clamping) voltage: 330 V is the best common rating. Higher numbers protect less.",
    "Joules is how much the protector can absorb over its life. 1,000 or more for computers, TVs, and consoles.",
    "Pick one with a 'protected' light. When that light goes out, the protection is used up even if the outlets still work. Replace it.",
    "Coax and Ethernet ports on the protector cover the modem and TV lines too. Surges come in on those.",
    "A battery backup (UPS) for the modem and router keeps internet and phone calls going through short outages and gives the computer time to shut down cleanly.",
    "Big storm coming? Unplug the expensive stuff. That's the only sure protection from a nearby strike.",
    "Whole-house surge protection at the breaker panel exists. An electrician installs it."
  ],
  shortcut: "UL 1449, 330 V, 1,000+ joules, a working light. Unplug for big storms.",
  cheese: "Write the purchase date on the protector with a marker. If it's 3 to 5 years old or went through a big surge, retire it.",
  avoid: ["Don't plug a space heater, fridge, or window unit into a surge strip. Straight into the wall.", "Don't chain power strips together.", "Don't trust a strip whose protected light is out."],
  sources: [SURGE, EATON, READYPWR],
  m: P({ kw: ["surge protector", "power strip", "battery backup", "lightning", "power surge", "storm electronics", "protect electronics"] })
}
);
})();
