import { useState } from "react";
import { Grid3x3 } from "lucide-react";
import bunkImg from "@/assets/bunk-room.webp";
import deskBedroomImg from "@/assets/desk-bedroom.webp";
import diningImg from "@/assets/dining-room.webp";
import livingImg from "@/assets/living-room.webp";
import kitchenImg from "@/assets/kitchen.webp";
import livingWideImg from "@/assets/living-room-wide.webp";
import basementBunkImg from "@/assets/basement-bunk-room.webp";
import bathGreenImg from "@/assets/bathroom-green.webp";
import bathVanityImg from "@/assets/bathroom-vanity.webp";
import BoardPanel from "@/components/board/BoardPanel";
import StampHeading from "@/components/board/StampHeading";
import TornSheet from "@/components/board/TornSheet";
import Polaroid from "@/components/board/Polaroid";
import MeritPatch from "@/components/board/MeritPatch";
import PhotoGallery from "@/components/PhotoGallery";
import { propertyPhotos } from "@/data/property-photos";
import type { PinColor } from "@/components/board/PushPin";

// The nine room photos as a cluster of pinned-and-taped snapshots.
const snapshots: {
  img: string;
  alt: string;
  caption: string;
  rotate: number;
  fastener: "pin" | "tape";
  pinColor?: PinColor;
  portrait?: boolean;
  width?: number;
  height?: number;
}[] = [
  { img: diningImg, alt: "Dining table with lake views", caption: "Big Dining Table — room for everyone. Pass the corn.", rotate: -2.5, fastener: "pin", pinColor: "red" },
  { img: livingImg, alt: "Warm living room", caption: "Cozy Living Space — board games. Rainy afternoons. Extra blankets.", rotate: 1.8, fastener: "tape" },
  { img: kitchenImg, alt: "Kitchen", caption: "Full Kitchen — morning coffee. Big breakfasts. Late-night snacks.", rotate: -1.2, fastener: "pin", pinColor: "yellow" },
  { img: bunkImg, alt: "Bunk room with nautical decor", caption: "Bunk Rooms (cousins' quarters)", rotate: 2.2, fastener: "pin", pinColor: "green" },
  { img: deskBedroomImg, alt: "Bedroom with an iron bed, a desk and anchor decor", caption: "Bedroom 2 — a desk, if someone has to work", rotate: -2, fastener: "tape" },
  { img: livingWideImg, alt: "Open living and dining area", caption: "Living Area — the whole gang fits", rotate: 1.4, fastener: "pin", pinColor: "navy" },
  { img: basementBunkImg, alt: "Basement bedroom with a twin-over-full bunk bed and oars on the wall", caption: "Basement Bunks — twin-over-full, oars on the wall", rotate: -1.6, fastener: "tape" },
  { img: bathGreenImg, alt: "Green bathroom with a Go Jump in the Lake sign", caption: "Bathroom — the sign says it all", rotate: 2, fastener: "pin", pinColor: "red" },
  { img: bathVanityImg, alt: "Bathroom vanity with oak cabinets and mosaic tile backsplash", caption: "Second Bathroom — less waiting in line", rotate: -1, fastener: "pin", pinColor: "yellow" },
];

const ExperienceSection = () => {
  const [gallery, setGallery] = useState({ open: false, index: 0 });
  const openAt = (index: number) => setGallery({ open: true, index });

  return (
    <BoardPanel id="experience">
      <div className="relative text-center mb-12 max-w-xl mx-auto">
        <StampHeading className="text-2xl sm:text-4xl mb-5">The Experience</StampHeading>
        <TornSheet
          variant="white"
          rotate={0.8}
          className="inline-block px-6 py-3 max-w-md mx-auto"
        >
          <p className="font-hand text-xl sm:text-2xl text-[#2b2520]/80">
            Everything you need. Nothing you don't.
          </p>
        </TornSheet>
        <MeritPatch
          icon="paddle"
          label="Paddling merit patch"
          felt="cream"
          rotate={10}
          className="absolute -top-3 right-0 hidden sm:block pointer-events-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
        {snapshots.map((s, i) => (
          <Polaroid
            key={s.alt}
            src={s.img}
            alt={s.alt}
            caption={s.caption}
            rotate={s.rotate}
            fastener={s.fastener}
            pinColor={s.pinColor}
            imgClassName={s.portrait ? "aspect-[3/4]" : "aspect-[4/3]"}
            width={s.width}
            height={s.height}
            draggable
            onOpen={() => openAt(Math.max(0, propertyPhotos.findIndex((p) => p.src === s.img)))}
          />
        ))}
      </div>

      <div className="text-center mt-12">
        <button
          type="button"
          onClick={() => openAt(0)}
          className="inline-flex items-center gap-2 bg-white text-[#2b2520] text-sm font-semibold border border-[#2b2520]/20 rounded-lg px-5 py-2.5 shadow-lifted hover:bg-[#2b2520]/5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
        >
          <Grid3x3 size={16} />
          Show all {propertyPhotos.length} photos
        </button>
      </div>

      <PhotoGallery
        photos={propertyPhotos}
        open={gallery.open}
        startIndex={gallery.index}
        onClose={() => setGallery((g) => ({ ...g, open: false }))}
      />
    </BoardPanel>
  );
};

export default ExperienceSection;
