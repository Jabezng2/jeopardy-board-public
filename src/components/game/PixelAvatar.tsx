"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { PIXEL_AVATARS } from "@/lib/avatars";
import { AvatarSvg } from "./AvatarSvg";
import { cn } from "@/lib/utils";
import { AvatarPicker } from "./AvatarPicker";

// Faces are sized to a whole multiple of the 12×12 grid so every art
// pixel lands on whole screen pixels (fractional sizes make some pixel
// columns 3px wide and others 4px). Face ≈ 75% of the circle.
const SIZES = {
  sm: { circle: "w-[26px] h-[26px]", face: "w-[19px] h-[19px]" }, // too small for whole pixels
  md: { circle: "w-8 h-8", face: "w-6 h-6" }, // 2px per art pixel
  lg: { circle: "w-12 h-12 border-2", face: "w-9 h-9" }, // 3px
  xl: { circle: "w-16 h-16 border-2", face: "w-12 h-12" }, // 4px
  xxl: { circle: "w-20 h-20 border-[3px]", face: "w-[60px] h-[60px]" }, // 5px
} as const;

const CIRCLE =
  "relative inline-flex flex-none items-center justify-center overflow-hidden rounded-full border border-line bg-[radial-gradient(circle_at_32%_28%,var(--raised-hover),var(--raised)_70%)] p-0";

const RUDOLPH_NOSE =
  "after:absolute after:bottom-[1px] after:left-1/2 after:h-[7px] after:w-[7px] after:-translate-x-1/2 after:rounded-full after:bg-[#ff3b30] after:shadow-[0_0_6px_2px_rgba(255,59,48,0.85)] after:content-['']";

interface PixelAvatarProps {
  avatarId: number;
  size?: keyof typeof SIZES;
  /** When set, the avatar is a button that opens the picker for this team. */
  teamIndex?: number;
  /** Small pencil badge hinting that the avatar can be changed. */
  showEditBadge?: boolean;
  isRudolph?: boolean;
  className?: string;
}

export function PixelAvatar({ avatarId, size = "md", teamIndex, showEditBadge = false, isRudolph = false, className }: PixelAvatarProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const face = (
    <div className={cn("flex-none", SIZES[size].face)}>
      <AvatarSvg avatarId={avatarId} />
    </div>
  );

  if (teamIndex === undefined) {
    return <div className={cn(CIRCLE, SIZES[size].circle, isRudolph && RUDOLPH_NOSE, className)}>{face}</div>;
  }

  const name = PIXEL_AVATARS[avatarId]?.name ?? "avatar";
  return (
    <>
      <button
        type="button"
        aria-label={`Change avatar (currently ${name})`}
        title="Change avatar"
        onClick={(e) => {
          e.stopPropagation();
          setPickerOpen(true);
        }}
        className={cn(
          "group relative inline-flex flex-none cursor-pointer rounded-full p-0 transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] will-change-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
          className
        )}
      >
        <span className={cn(CIRCLE, SIZES[size].circle, "transition-[border-color,box-shadow] duration-150 group-hover:border-gold group-hover:bg-raised-hover group-hover:shadow-[0_0_14px_rgba(243,193,74,0.45)]", isRudolph && RUDOLPH_NOSE)}>{face}</span>
        {showEditBadge && (
          <span className="absolute -right-0.5 -bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-board-bg-2 bg-gold text-board-bg shadow">
            <Pencil className="h-2.5 w-2.5" strokeWidth={3} />
          </span>
        )}
      </button>
      <AvatarPicker teamIndex={teamIndex} open={pickerOpen} onOpenChange={setPickerOpen} />
    </>
  );
}
