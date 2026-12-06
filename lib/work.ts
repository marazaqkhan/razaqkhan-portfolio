// Jobs and internships, newest first. Titles and dates match the resume.

export type Job = {
  id: string; // anchor on the home page: #work-<id>
  title: string;
  company: string;
  place: string;
  when: string;
  current?: boolean;
  summary: string;
  bullets: string[];
  tags: string[];
};

export const work: Job[] = [
  {
    id: "simbe",
    title: "Robotics Deployment and Support Engineer",
    company: "Simbe Robotics",
    place: "Remote",
    when: "Sep 2026 to now",
    current: true,
    summary:
      "Simbe builds Tally, a robot that scans store shelves. I help get new robots from install to daily scanning across a large retail fleet.",
    bullets: [
      "Map new stores with SLAM, then edit waypoints and scene settings so the robot covers every aisle it should.",
      "Track every robot still in deployment each day: read the tickets and robot data, find what is blocking each store, and post one clear status for the team.",
      "Check scan results after large test runs, comparing coverage and image quality to find the robots that need a hardware or software fix.",
      "Write Python tools that cut manual setup work, like placing waypoints from a store's floor plan.",
    ],
    tags: ["SLAM mapping", "Waypoint editing", "Fleet operations", "Jira", "Python"],
  },
  {
    id: "directed-machines",
    title: "Robotics Field Engineer",
    company: "Directed Machines",
    place: "Reynolds, IN",
    when: "Mar 2026 to Jul 2026",
    summary:
      "I ran a fleet of seven autonomous mowing robots on a 2,500 acre solar farm, and kept all of them working.",
    bullets: [
      "Built waypoint plans that route the mowers between panel rows, tuning post clearance and obstacle detection width so they mow without hitting anything.",
      "Ran the fleet every day: 15 km of autonomous mowing a day and a 13 acre inverter block a week.",
      "Found and fixed faults, often remotely from the robot's camera feed: sensor calibration and connectivity, plus hands on repairs to drivetrains, mowers and antennas. Every issue was tracked in GitHub.",
    ],
    tags: ["AMR navigation", "Field robotics", "Remote diagnostics", "GitHub"],
  },
  {
    id: "clarapath",
    title: "Robotics Engineer Co-op",
    company: "Clarapath",
    place: "Hawthorne, NY",
    when: "May 2024 to Dec 2024",
    summary:
      "Clarapath builds machines that automate pathology lab work. I built the tools that test and bring up those machines faster.",
    bullets: [
      "Built a Python tool with server integration that flashes firmware onto Jetson boards in one click, so assemblers no longer need Linux commands. The job went from 8 hours to 30 minutes.",
      "Built Voila GUIs with multithreading, SQL and hardware control to drive motors, read encoders and check 30+ points on each machine. Validation went from 4 hours to 10 minutes per machine.",
      "Added PLC door sensors and latches to the machine's C++ control code, with ROS based fail safe logic, so operators are never exposed to the blades or UV light.",
    ],
    tags: ["Python", "Jetson", "Voila", "SQL", "C++", "ROS", "PLC"],
  },
  {
    id: "farm-sathi",
    title: "Robotics Engineer",
    company: "Dhi Sathi Robotics (Farm Sathi)",
    place: "India",
    when: "Jul 2022 to Jun 2023",
    summary:
      "An agricultural robot startup. I came in on the electronics side and ended up doing a lot of the field work too.",
    bullets: [
      "Built ROS based RTK-GPS waypoint navigation: recorded u-blox waypoints and prototyped a Pixhawk / ArduPilot controller to move the robot from teleoperation toward autonomy.",
      "Built a modular RS485 network so the tiller, sprayer and plow modules talk over one bus, wrote the firmware for their messages, and built production ready electrical boxes.",
      "Debugged robots in the field: checked voltages and shorts, worked out whether a fault was electrical or software, and passed my readings to the embedded team.",
    ],
    tags: ["ROS", "RTK-GPS", "Pixhawk", "ArduPilot", "RS485", "Embedded C"],
  },
  {
    id: "introbotics",
    title: "Robotics Intern",
    company: "Introbotics Systems",
    place: "India",
    when: "Jan 2022 to Jul 2022",
    summary: "I built an indoor mobile robot with an arm, and the work became a published paper.",
    bullets: [
      "Built the navigation stack for an indoor logistics AMR: RPLidar with gmapping SLAM and AMCL localization on the ROS navigation stack, for reliable mapping and goal navigation around obstacles.",
      "Built the perception pipeline to find a chosen object on a cluttered table, using an overhead depth camera and YOLO to get its 3D position.",
      "Moved a 5-DOF arm to those targets by transforming object coordinates into the arm's base frame and planning collision aware motion with MoveIt.",
      "Published as “ROS Based Autonomous Mobile Manipulator Robot” (Atlantis Press, Springer Nature), and won first prize in the Dr. Abdul Kalam Innovation Challenge.",
    ],
    tags: ["ROS", "gmapping", "AMCL", "YOLO", "OpenCV", "MoveIt"],
  },
];
