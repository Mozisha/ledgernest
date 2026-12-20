import { Bricks } from "./Bricks";

// A short stretch of wall: two courses of bricks, laid half a brick apart, with the accent at the centre.
const wall = ["ggaggg", "gggaggg"];
const colours = { g: "bg-nest-900/12", a: "bg-accent" };

/** A divider between sections: a little brick wall that builds itself as it scrolls into view. */
export function BrickDivider() {
  return (
    <Bricks pattern={wall} palette={colours} bond drop={48} stagger={0.05} className="flex justify-center [--cell-h:11px] [--cell-w:26px]" />
  );
}
