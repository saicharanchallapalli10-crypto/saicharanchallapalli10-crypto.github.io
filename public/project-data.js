const PROJECTS = [
  {
    slug: "bagalong",
    summary: "A robotic carrier that follows you and lifts your load.",
    brief: "A robotic bag that holds your belongings and follows you. A built-in scissor lift raises your belongings to a comfortable height.",
    overview: "Our eight-member Forge Hardware Product Lab team built a front-wheel-drive bag for straight-line following on flat ground. A wearable UWB tag tells the bag how far away its owner is.",
    highlights: [
      "Component selection and integration — I led component selection and integrated the full electronics system, coordinating two other electrical engineers and the mechanical team.",
      "Testing and debugging — I ran repeated build, test and repair cycles. After fixing wiring faults and filtering encoder noise, I got the wheels to stay within 1–2 encoder counts of each other on the bench.",
      "Wi-Fi control interface — I designed and built a mobile web interface that sent commands to the ESP32-S3 via its built-in Wi-Fi transceiver. Users could raise or lower the scissor lift and toggle autonomous follow mode from their phones.",
      "UWB tracking — I programmed the ultra-wideband distance sensors and ran walking tests to tune how the cart starts, adjusts speed and stops at a typical walking pace."
    ],
    work: [
      "Power and integration — I coordinated two other electrical engineers and the mechanical team. I wired a 12 V LiFePO₄ battery through a 15 A fuse and switch, then added a 5 V converter for the control electronics.",
      "UWB tracking — I flashed both Qorvo boards with J-Link and set up two-way ranging. The bag streams distances to the ESP32-S3 at 115,200 baud. A five-sample median filter smooths noisy readings.",
      "Wheel feedback — I corrected a missing ground and mismatched encoder wiring. Voltage dividers reduced the 5 V signals to 3.3 V. With hardware pulse filtering and speed trim, the wheels stayed within 1–2 counts on the bench.",
      "Follow-me firmware — I separated the start and stop thresholds by 15 cm to prevent stuttering. Speed ramps up by 3% and down by 10% per step. The motors stop within about a second if the tag disappears.",
      "Lift controls — I wired the FIT0403 motor, verified encoder counts and replaced Wi-Fi lift controls with physical Up, Down and Stop buttons. I designed homing, an upper travel limit, stall detection and a runtime cutoff."
],
    tech: ["ESP32-S3","DWM3001CDK","LiFePO₄","FIT0186","FIT0403"],
    notes: ["Bench test: the wheels stayed still within 30 cm, accelerated as the tag moved away and stopped when it returned.","I documented the motor tests, wiring faults and development workflow so teammates could repeat the checks."],
    name: "BagAlong",
    shortDescription: "An autonomous follow-me bag with UWB tracking and ESP32-S3 motor control.",
    previewImage: "/bagalong/highlights.jpg",
    dateRange: "September 2026 - December 2026",
    page: "/projects/bagalong"
  },
  {
    slug: "audio-analyzer",
    brief: "Plug an audio source into the 3.5 mm jack to see which frequencies are strongest. The board separates the sound into bass, midrange and treble bands. Bars on the display rise and fall with the music.",
    highlights: [
      "Designed a two-layer KiCad board that keeps the analog audio path away from USB and display signals.",
      "Combined stereo into mono and biased it at 1.65 V. I set the gain to 3× and filtered frequencies above 16 kHz before sampling.",
      "Used the ESP32-S3 to split audio into frequency bands with an FFT and display them as live bars on the OLED."
],
    summary: "Live audio frequencies on an OLED.",
    overview: "A USB-C powered board turns stereo audio from a 3.5 mm jack into live frequency bars. A rotary encoder controls sensitivity and display mode.",
    work: ["Designed a two-layer PCB with separate analog and digital paths.","Summed stereo to mono and biased the signal at 1.65 V.","Used 3× gain and a 16 kHz low-pass filter ahead of the ADC.","Used an ESP32-S3 to compute the FFT and drive the OLED.","Revised the power supply for Wi-Fi current peaks and routed USB away from the audio path."],
    tech: ["KiCad","ESP32-S3","MCP6002","FFT","OLED"],
    notes: ["Rev B uses a 600 mA AP2112K regulator and lowers gain from 11× to 3× to avoid clipping. The 3D model shows the earlier revision."],
    name: "Real-Time Audio Spectrum Analyzer",
    // 2–3 sentence brief shown on the TILE
    shortDescription:
      "Designed a USB-C powered PCB in KiCad that uses an ESP32-S3 to sample audio from a 3.5mm line-in and display a live frequency-band equalizer on an onboard OLED, with a rotary encoder for mode and sensitivity control.",
    eyebrow: "Hardware / Embedded",          // ← category line shown in the detail view
    // Detail-view body paragraphs (each renders as its own <p>)
    paragraphs: [
      "From a high-level perspective, the board takes weak stereo audio from a 3.5mm jack, AC-couples it to strip any DC offset, sums it to mono, biases it to 1.65V so it fits inside the ESP32's 0–3.3V ADC window, amplifies it ×3 for good ADC resolution, then filters out any frequencies above ~16kHz before digitizing. Firmware then runs FFT math to split the audio into frequency bands and draws them as animated bars on the OLED in real time.",
      "I decided to take this project on mainly because I think it's just really cool. When I listen to music on my laptop, I usually have an equalizer running on a second screen to visualize the music; I've always liked seeing the highs, mids, and lows move as it plays. That inspired me to build a physical device that shows the same kind of equalizer, but in hardware. I also wanted to learn more about how op-amps and ADCs work, so this project let me combine both of those goals.",
    ],
    chips: [], // ← info chips in detail
    keyDecisions: [                                          // ← "Key design decisions" bullets in detail
      "Rail-to-rail MCP6002 op-amp (not LM358) for clean single-supply 3.3V operation",
      "Two-op-amp topology: one for ×3 audio gain, second half as a unity buffer for the 1.65V mid-rail reference",
      "Separate analog 3.3V rail via ferrite bead to isolate the op-amp from digital switching noise",
      "RC anti-alias filter (~16kHz cutoff) ahead of the ADC to prevent aliasing in the FFT",
      "Star-grounded 2-layer PCB layout with stitching vias and analog/digital domain separation",
      "ESP32-S3 for its DSP-accelerated FFT, native USB flashing, and hardware SPI",
      "Passive USB-C sink configuration (two 5.1kΩ CC resistors)",
    ],
    dateRange: "June 2026 - August 2026",            // ← shown on the tile
    previewImage: "./images/Audiosensepcb.png",  // ← tile image + detail fallback when no 3D model
    tileImageFit: "cover",                        // ← "cover" fills the tile media edge-to-edge; default "contain"
    model3D: "/pcbs/audiosense.glb",              // ← 3D model path (.glb/.gltf), or null to use previewImage
    // This model's origin differs from the other boards', so let model-viewer center
    // the camera on its own bounding-box center (stays centered across resizes).
    camera: { target: "auto" },
    modelNote: {                                  // ← flags the 3D model as outdated (badge + line below the viewer)
      badge: "Older revision",
      text: "Note: this 3D model shows the previous board revision and doesn't include the Rev B changes below.",
    },
    revisionNotes: {                              // ← collapsible notes shown below the 3D viewer
      title: "Revision notes: Rev B",
      groups: [
        {
          heading: "Power",
          items: [
            "Swapped the MCP1700 (250 mA) for an AP2112K-3.3 (600 mA) to handle ESP32-S3 Wi-Fi current peaks without brownout resets.",
            "Grouped the USB-C input, fuse, reverse-protection diode, TVS, and bulk cap into one tight cluster at the connector, so the TVS clamps transients before they reach the rest of the board.",
          ],
        },
        {
          heading: "Analog front end",
          items: [
            "Lowered the op-amp gain from 11× to 3× so standard line-level audio stays inside the ADC range without clipping. Fine sensitivity moves to firmware via the rotary encoder.",
            "Packed the gain resistors directly against the op-amp's inverting input and placed its decoupling cap at the supply pin to reduce noise pickup.",
            "Moved the mid-rail bias filter cap to the divider's midpoint.",
          ],
        },
        {
          heading: "Layout",
          items: [
            "Re-placed blocks to follow the ESP32-S3 module's pinout: USB and power on one side, analog on the other, so the SPI display lines and USB data pair no longer cross the audio path.",
            "Added a copper keepout under the module antenna and moved the metal-bodied encoder away from it.",
          ],
        },
        {
          heading: "MCU support",
          items: [
            "Wired the USB-C data lines to the ESP32-S3's native USB for flashing, and added a UART test header as a backup.",
            "Increased the EN reset cap to 1 µF and the bulk cap to 22 µF, following Espressif's hardware design guidelines.",
          ],
        },
      ],
    },
  },
  {
    slug: "power-meter",
    brief: "Plug this meter between a USB-C charger and a device to see how much power the device is drawing. The screen shows voltage, current and power in real time while the charger and device negotiate their charging speed.",
    highlights: [
      "Designed an inline USB-C board in KiCad that passes both CC lines through so the charger and device can negotiate power.",
      "Used an INA226 and a 10 mΩ shunt to sense current on the supply side. A buck converter provides 3.3 V from a 5–20 V input.",
      "Used a XIAO RP2040 to read the sensor over I²C and display voltage, current and power on an OLED."
],
    summary: "Live USB-C voltage, current and power.",
    overview: "This meter sits between a charger and a device. It displays voltage, current and power while preserving USB Power Delivery negotiation.",
    work: ["Designed a pass-through PCB in KiCad.","Measured high-side current with an INA226 and 10 mΩ shunt.","Used a buck converter to supply 3.3 V across a 5–20 V input range.","Passed CC1 and CC2 through and used the RP2040 to drive the OLED."],
    tech: ["INA226","TPS62933","XIAO RP2040","I²C","OLED"],
    notes: ["Assembly in progress."],
    name: "USB-C Inline Power Meter",
    // 2–3 sentence brief shown on the TILE
    shortDescription:
      "Designed a pass-through USB-C power meter in Kicad that measures voltage, current, and power " +
      "delivered to a device in real time and shows all three on an onboard screen. ",
    eyebrow: "Hardware / Embedded",          // ← category line shown in the detail view
    // Detail-view body paragraphs (each renders as its own <p>)
    paragraphs: [
      "I designed a pass-through USB-C power meter in KiCad that measures voltage, current, and power delivered to USB-C devices in real time. The design uses an INA226 for high-side current sensing across a 10mΩ shunt, a wide-input buck regulator (TPS62933) to handle the full USB-PD voltage range (5V-20V), and an RP2040 driving an OLED display. I took this project on to learn how USB-C Power Delivery works at a low level and to get hands-on experience with PCB design — originally I just wanted to buy a USB-C power meter to test my devices, but figured why not use the opportunity to learn something new and build one myself!",
      "From a high-level perspective, the power meter sits inline between a USB-C charger and a device, measuring the voltage and current flowing through VBUS in real time. It then displays all three values (voltage, current, power) on a OLED, while passing through the USB-C CC pins so USB Power Delivery negotiation between the charger and device still works normally.",
    ],
    chips: ["Started: May 10th, 2026", "Completed: June 8th, 2026", "Assembly in progress!"], // ← info chips in detail
    keyDecisions: [                                          // ← "Key design decisions" bullets in detail
      "High-side current sensing with a 10 mOhm shunt and TI INA226 over I2C.",
      "Wide input TPS62933 buck regulator for the 3.3V rail across the full USB-PD range.",
      "Passive CC1/CC2 pass-through to preserve USB-PD negotiation",
      "Seeed XIAO RP2040 microcontroller for I2C control and display drive.",
    ],
    dateRange: "April 2026 - June 2026",            // ← shown on the tile
    previewImage: "./images/Powersense.png",  // ← tile image + detail fallback when no 3D model
    tileImageFit: "cover",                        // ← "cover" fills the tile media edge-to-edge; default "contain"
    model3D: "/pcbs/powersense.glb",              // ← 3D model path (.glb/.gltf), or null to use previewImage
  },
  {
    slug: "swd-adapter",
    brief: "A debug probe lets you load code onto a microcontroller and step through it to find bugs. Some boards have the connector flipped, so the probe’s cable doesn’t line up. This adapter lets you plug into either orientation without rewiring the cable.",
    highlights: [
      "Designed my first PCB in KiCad for AerospaceNU to connect a debug probe to ARM microcontrollers.",
      "Placed two 10-pin headers on one compact board, one standard and one flipped.",
      "Mapped the SWD signals to the corresponding pins on both headers so either orientation works without rewiring."
],
    summary: "One adapter for two ARM pinouts.",
    overview: "My first PCB design for AerospaceNU connects a debug probe to either orientation of a 10-pin ARM header.",
    work: ["Designed a compact adapter in KiCad.","Placed a standard header and a flipped header on one board.","Routed both layouts so the probe works without rewiring."],
    tech: ["KiCad","SWD","ARM 10-pin"],
    name: "SWD Debug Adapter",
    // 2–3 sentence brief shown on the TILE
    shortDescription:
      "As part of the AerospaceNU club, this was the first PCB I ever designed; A dual orientation SWD debug adapter that supports both standard and flipped ARM 10-pin headers.",
    eyebrow: "Hardware / Embedded",          // ← category line shown in the detail view
    // Detail-view body paragraphs (each renders as its own <p>)
    paragraphs: [
      "Designed a compact SWD debug adapter board in KiCad that lets you connect a debug probe to ARM microcontrollers regardless of the target's header orientation. The board has two 10-pin connectors, one standard and one flipped ,so it works with both pinout layouts without rewiring.",
    ],
    chips: [], // ← info chips in detail
    dateRange: "March 2026 - April 2026",                            // ← shown on the tile
    previewImage: "./images/aeropcb.png",         // ← tile preview image
    tileImageFit: "cover",                        // ← fills the tile media edge-to-edge (matches USB-C)
    model3D: "/pcbs/aeropcb.glb",                 // ← 3D model path (.glb/.gltf), or null to use previewImage
  },
  {
    slug: "smart-parking",
    summary: "Dynamic pricing for a 100-space lot.",
    overview: "Our three-person EECE 2140 team built a web app for real-time parking reservations. Rates change with occupancy and reservation length.",
    work: ["Implemented PricingEngine and ParkingSpot in C++.","Calculated reservation prices from demand and duration.","Connected the user, pricing and parking classes through the server.","Validated HTTP requests and styled the interface with CSS."],
    tech: ["C++","HTTP","CSS"],
    name: "Smart Parking Reservation Simulator",
    // 2–3 sentence brief shown on the TILE
    shortDescription:
      "Developed the core backend of a smart parking reservation system with dynamic pricing alogrithm and parking " +
      "management in c++. Connected the application's components and designed the frontend UI using CSS.",
    eyebrow: "Software / Full-Stack",             // ← category line shown in the detail view
    // Detail-view body paragraphs (each renders as its own <p>)
    paragraphs: [
      "For EECE 2140, I worked as part of a three-person team to develop a Smart Parking Reservation Simulator; The goal was to create a web-based application with a C++ backend designed to simulate a 100 spot parking facility with real-time reservations and dynamic pricing.",
      "I was responsible for designing and implementing the PricingEngine and ParkingSpot classes; <strong>I developed an algorithmic pricing system that dynamically adjusted reservation costs based on real time parking demand, including factors such as lot occupancy and reservation duration.</strong>",
      "I also integrated the project's backend by connecting the User, PricingEngine, and ParkingSpot classes through the main server. This involved processing HTTP requests, validating user input, coordinating data between classes, and returning responses to the frontend.",
      
    ],
    chips: ["Started: February 2026", "Completed: April 2026"], // ← info chips in detail
    dateRange: "February 2026 - April 2026",                      // ← shown on the tile
    previewImage: "./images/c++preview.png",       // ← tile image
    tileImageFit: "cover",                          // ← fills the tile media edge-to-edge (matches PCB tiles)
    detailImage: "./images/c++main.png",           // ← detail-view image (no 3D model)
    model3D: null,                                 // ← 3D model path (.glb/.gltf), or null to use images
    projectLink: {
      url: "https://github.com/saicharanchallapalli10-crypto/Smart-Parking-Reservation-Simulator-",
      text: "Click here to visit the Github repository where more details and documentation exist for the project! "
    }
  },
  {
    slug: "arcade-game",
    summary: "Six cups with automatic scoring.",
    overview: "I led electronics for a four-person cup pong project. Players get six balls and can score each cup once for a maximum of 260 points.",
    work: ["Wired six photoresistors and used a lamp to stabilize the light level.","Programmed each cup to score when a ball blocked its sensor.","Linked two Pico boards to track all six cups on one LCD.","Added a reset button and documented the wiring."],
    tech: ["MicroPython","Raspberry Pi Pico","LCD","Photoresistors"],
    name: "Arcade Game Project",
    // 2–3 sentence brief shown on the TILE
    shortDescription:
      "As the technical lead of a four person project, I wired and programmed the technical components of a cup pong arcade game in MicroPython using two separate Raspberry Pi " +
      "Pico boards with inter-board communication, photoresistor-based scoring, and real-time LCD point tracking.",
    eyebrow: "Hardware / Embedded",               // ← category line shown in the detail view
    // Detail-view body paragraphs (each renders as its own <p>)
    paragraphs: [
      "For Cornerstone of Engineering 1, I served as the technical lead on a four-person team that developed an arcade game. My team built a physical cup pong game with automated electronic scoring. The game has six cups spread across a base and backboard, each worth different points based on distance and elevation — 10, 20, 30, and 40 for the base cups, and 60 and 100 for the two backboard cups. The player gets six balls, unlimited time, and each cup can only be scored once, for a max of 260 points.",
      "As the technical lead of the project, I made it so the game ran on two Raspberry Pi Pico microcontrollers programmed in MicroPython. Each cup contained a photoresistor that continuously measured ambient light levels. When a ball landed in a cup and blocked the light, the sensor reading dropped below a coded threshold, triggering the corresponding point value to be sent to an LCD display. A desk lamp positioned above the game kept the baseline light level high, so the contrast created when a ball landed was large and detection remained reliable.",
    ],
    chips: ["Started: October 2025", "Completed: December 2025"], // ← info chips in detail
    keyDecisionsHeading: "My contributions",       // ← custom heading for the bullet list below
    keyDecisions: [                                 // ← renders as a bulleted list in detail
      "Wired all six photoresistors in an organized manner and handled the full circuit layout across both boards.",
      "Documented all parts chosen and the connections between the parts.",
      "Wrote all the MicroPython code including the scoring logic and threshold detection.",
      "Set up two separate Pico boards and established inter-board communication so sensor readings from one board could be sent to the other and all six scores tracked from a single display.",
      "Integrated all wiring and electronics into the physical game after the structure was built.",
      "Programmed a reset button so the next player can zero out the score and start a new round.",
    ],
    dateRange: "October 2025 - December 2025",     // ← shown on the tile
    previewImage: "./images/corner-preview.JPG",   // ← tile image
    tileImageFit: "cover",                          // ← fills the tile media edge-to-edge
    detailImage: "./images/corner-main.JPG",       // ← primary detail-view image
    detailImage2: "./images/corner-wiring.jpg",    // ← optional second image, rendered below the primary
    model3D: null,                                 // ← 3D model path (.glb/.gltf), or null to use images
  },
  {
    slug: "nuli",
    brief: "I designed this radio board for AerospaceNU so the team can send commands to a rocket from the ground. It’s designed so the team can arm or disarm flight computers and turn on onboard cameras before launch without touching the rocket.", name: "NULI Avionics Radio Board", previewImage: "/images/nuli.png",
    model3D: "/pcbs/nuli.glb",
    summary: "A compact LoRa radio board for AerospaceNU.",
    shortDescription: "A four-layer avionics radio board for the NULI team.",
    dateRange: "September 2026 - Present",
    overview: "I’m designing a compact avionics radio board for AerospaceNU’s NULI team. It pairs an ATSAMD21 microcontroller with a LoRa radio and an external antenna connection.",
    work: [
      "Laid out a 49.67 × 30.74 mm four-layer PCB in KiCad for the NULI avionics team.",
      "Integrated the ATSAMD21 microcontroller, E22-900MM22S LoRa module and SMA antenna connector.",
      "Set separate trace widths and clearances for power and signal routing. Routing and design checks are still in progress."
    ],
    tech: ["KiCad 10","ATSAMD21","LoRa","SMA","4 layers"],
    notes: ["Layout in progress. The model shows the current design before final routing and verification."]
  },
];
if (typeof module !== 'undefined') module.exports = PROJECTS;
