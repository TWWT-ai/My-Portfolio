/**
 * From Uiverse.io by barisdogansutcu - https://uiverse.io/barisdogansutcu/big-moose-69
 * MIT License, Copyright (c) barisdogansutcu (Barış Doğan Sütçü)
 *
 * The inside of the two home-page buttons. Put it in any link or button with
 * the class "penguin-btn" (styles in globals.css). Pointing at the button sends
 * the penguin across it: she grows and pushes the label out, and "now!" slides in.
 *
 * She is the first frame of the page-transition runner, 32x48 pixels.
 * Changing the picture? Give the file a new name, or browsers may keep showing
 * the old one.
 */

import Image from "next/image";

export default function PenguinLabel({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* The lane is as wide as the button, so she always stops near the right
          end however long the label is. */}
      <span className="penguin-lane" aria-hidden="true">
        <Image src="/penguin-32x48.png" alt="" width={32} height={48} loading="eager" unoptimized />
      </span>
      <span className="penguin-now" aria-hidden="true">now!</span>
      <span className="penguin-text">{children}</span>
    </>
  );
}
