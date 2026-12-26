import { Hero } from "../components/Hero";
import { Snow } from "../components/Snow";
import { Studio } from "../components/Studio";
import { Recommendations } from "../components/Recommendations";

export function Home() {
  return (
    <>
      <Snow />
      <Hero />
      <Studio />
      <Recommendations />
    </>
  );
}
