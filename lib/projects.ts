// Academic and personal projects. Each one has its own page at /projects/[slug].
// Wording follows what was actually done: "ran and analyzed", "planned", "my part".

export type ProjectSection = { heading: string; body: string[] };

export type Project = {
  slug: string;
  title: string;
  where: string;
  when: string;
  oneLine: string;
  tags: string[];
  sections: ProjectSection[];
  githubUrl?: string;
};

export const projects: Project[] = [
  {
    slug: "terrain-mapping-edge",
    title: "Terrain mapping on edge hardware for a quadruped",
    where: "Northeastern University, research under Prof. Alireza Ramezani",
    when: "Feb 2025 to Apr 2025",
    oneLine:
      "Tested whether a Jetson Nano could run a RealSense elevation mapping pipeline for a walking robot, then benchmarked it against a laptop to pick the right hardware.",
    tags: ["ROS2", "RealSense D455", "Jetson Nano", "Docker", "CUDA", "Gazebo", "URDF"],
    sections: [
      {
        heading: "The question",
        body: [
          "A quadruped needs to see the ground in front of it to choose where to step. The lab wanted to know which small onboard computer could run that depth pipeline in real time.",
        ],
      },
      {
        heading: "Getting it running on a Jetson Nano",
        body: [
          "I ran RealSense D455 point clouds into an elevation mapping stack on a 4 GB Jetson Nano. I rebuilt the setup inside Docker, used CUDA, spread the work across all four cores, switched from RViz to Foxglove, and streamed depth only to save resources.",
          "It partly worked, but the Nano always choked once real processing started.",
        ],
      },
      {
        heading: "Benchmarking",
        body: [
          "I profiled the point cloud and elevation mapping nodes on the Nano and on a laptop: frame rate, CPU and per core use, memory, latency and heat. The numbers showed the Nano was under resourced, which pointed the lab toward a stronger device.",
        ],
      },
      {
        heading: "Simulation",
        body: [
          "While new hardware was on order, I built a Gazebo quadruped on rugged terrain with a custom URDF and a RealSense plugin, feeding its depth into the same elevation mapping pipeline to make terrain maps.",
          "The next planned step was a CNN for picking safe footholds from those maps. That part was not built.",
        ],
      },
    ],
  },
  {
    slug: "computer-vision-deep-learning",
    title: "Computer vision and deep learning",
    where: "Northeastern University, coursework",
    when: "Jan 2024 to Apr 2024",
    oneLine:
      "An OpenCV pipeline for image retrieval and live face segmentation, plus CNN classifiers, including a VGG16 waste classifier with 94.5% accuracy on a live webcam.",
    tags: ["OpenCV", "PyTorch", "CNN", "Transfer learning", "VGG16", "Python"],
    sections: [
      {
        heading: "Classic vision",
        body: [
          "Built an OpenCV pipeline with filters, histogram based image retrieval and real time segmentation for face detection, plus camera calibration for an AR overlay.",
        ],
      },
      {
        heading: "Learned models",
        body: [
          "Trained a CNN with transfer learning to classify digits and Greek letters.",
          "Trained a VGG16 classifier that sorts waste as biodegradable or not from a live webcam feed, reaching 94.5% accuracy.",
        ],
      },
    ],
  },
  {
    slug: "orb-slam-campus",
    title: "ORB-SLAM2 on my own campus footage",
    where: "Northeastern University",
    when: "Fall 2023",
    oneLine:
      "Recorded video around campus and ran it through ORB-SLAM2 to study how monocular visual SLAM tracks features, closes loops and corrects drift.",
    tags: ["ORB-SLAM2", "Visual SLAM", "Monocular camera"],
    sections: [
      {
        heading: "What I did",
        body: [
          "I recorded my own footage walking around campus and ran it through ORB-SLAM2. I did not build the SLAM system; I ran it and analyzed how it behaves.",
          "I looked at how it tracks features from frame to frame, when it detects a loop, and how much the map drifts before a loop closure pulls it back.",
        ],
      },
    ],
  },
  {
    slug: "search-and-rescue-robot",
    title: "Search and rescue robot",
    where: "Northeastern University, team coursework",
    when: "Oct 2023 to Dec 2023",
    oneLine:
      "ROS SLAM and autonomous exploration on a TurtleBot3, mapping an indoor space for a search and rescue task.",
    tags: ["ROS", "SLAM", "Frontier exploration", "TurtleBot3"],
    sections: [
      {
        heading: "My part",
        body: [
          "I built the SLAM and autonomous navigation side: the TurtleBot3 explored an unknown indoor space on its own and built a map of it as it went.",
          "A teammate built the AprilTag detection that marked victims on the map.",
        ],
      },
    ],
  },
];
