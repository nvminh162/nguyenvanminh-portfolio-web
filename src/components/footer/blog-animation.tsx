import Lottie from "lottie-react";
import { useReducedMotion } from "motion/react";
import animationData from "../../../public/assets/lottie/developer.json";

export default function BlogAnimation() {
  const reducedMotion = useReducedMotion();
  return <Lottie animationData={animationData} autoplay={!reducedMotion} loop={!reducedMotion} />;
}
