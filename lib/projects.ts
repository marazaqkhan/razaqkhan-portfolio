export type ProjectStatus = "live" | "in-progress" | "planned";

export type ProjectVisual = {
  src: string; // path to image in /public/projects/
  alt: string;
  width: number; // intrinsic size in pixels, used for aspect ratio
  height: number;
  caption?: string;
};

export type Project = {
  slug: string;
  title: string;
  oneLine: string; // short description for cards
  status: ProjectStatus;
  tags: string[];

  outcome?: string; // top of inverted pyramid: what it is, performance, contribution
  motivation?: string; // why it matters
  skills?: string[]; // strong action verbs: "designed", "built", "analyzed"
  technical?: string; // longer technical details for curious readers
  visuals?: ProjectVisual[];

  githubUrl?: string;
  liveUrl?: string;
};

export const projects: Project[] = [
  {
    slug: "point-cloud-elevation",
    title: "Point Cloud Elevation Mapping",
    oneLine: "Real-time terrain reconstruction from depth sensors for off-road navigation.",
    status: "in-progress",
    tags: ["ROS2", "PCL", "C++", "RealSense"],
  },

  {
    slug: "waste-classification",
    title: "Real-Time Waste Classification",
    oneLine: "Camera-based perception system that identifies waste categories (plastic, biodegradable, aluminum) for sorting.",
    status: "in-progress",
    tags: ["PyTorch", "OpenCV", "Python"],
  },

  {
    slug: "deepfake-detection",
    title: "Live Deepfake Detection Pipeline",
    oneLine: "Video and live-camera perception system detecting face manipulation in real-time.",
    status: "in-progress",
    tags: ["PyTorch", "OpenCV", "Python"],
  },
];