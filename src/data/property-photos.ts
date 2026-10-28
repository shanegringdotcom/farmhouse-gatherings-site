import houseExterior from "@/assets/house-exterior.webp";
import backyard from "@/assets/backyard.webp";
import housesFromLake from "@/assets/houses-from-lake.webp";
import deckView from "@/assets/deck-view.webp";
import deckLake from "@/assets/deck-lake.webp";
import lakeYard from "@/assets/lake-yard.webp";
import dock from "@/assets/dock.webp";
import livingRoom from "@/assets/living-room.webp";
import livingRoom3 from "@/assets/living-room-3.webp";
import livingRoomWide from "@/assets/living-room-wide.webp";
import gameShelf from "@/assets/game-shelf.webp";
import diningRoom from "@/assets/dining-room.webp";
import diningRoom2 from "@/assets/dining-room-2.webp";
import kitchen from "@/assets/kitchen.webp";
import bedroom from "@/assets/bedroom.webp";
import grandmasRoom from "@/assets/grandmas-room.webp";
import deskBedroom from "@/assets/desk-bedroom.webp";
import bunkRoom from "@/assets/bunk-room.webp";
import basementBunkRoom from "@/assets/basement-bunk-room.webp";
import bathroom from "@/assets/bathroom.webp";
import bathroomGreen from "@/assets/bathroom-green.webp";
import bathroomVanity from "@/assets/bathroom-vanity.webp";
import laundryBath from "@/assets/laundry-bath.webp";

// Every photo of the house and grounds, in photo-tour order: outside and the
// lake first, then room by room, numbered to match the four bedrooms
// and two full bathrooms in the copy. No people — family photos stay on /about.
// The guest-guide driveway shots (arrow overlays) are deliberately left out.
export const propertyPhotos: { src: string; alt: string; caption: string }[] = [
  { src: houseExterior, alt: "White two-story house with a deck, stairs and patio furniture", caption: "The house" },
  { src: backyard, alt: "Rear of the house with the deck, stairs and lawn in autumn", caption: "Back of the house" },
  { src: housesFromLake, alt: "Lakeside houses seen from the water, with a dock and shoreline", caption: "From the water" },
  { src: deckView, alt: "Lake view from the deck railing, with docks and shoreline homes", caption: "Deck view" },
  { src: deckLake, alt: "Deck railing overlooking the lake and dock in fall", caption: "Deck" },
  { src: lakeYard, alt: "Lawn path down to the dock and boat lift, with a fire pit", caption: "Yard to the lake" },
  { src: dock, alt: "White dock with a bench seat reaching into the lake", caption: "Dock" },
  { src: livingRoom, alt: "Wood-paneled living room with leather couches and a wood stove", caption: "Living room" },
  { src: livingRoom3, alt: "Living room with leather couches, wood stove and blue ottoman", caption: "Living room" },
  { src: livingRoomWide, alt: "Living room open to the dining area", caption: "Living and dining" },
  { src: gameShelf, alt: "Shelves of board games and puzzles with a wooden four-in-a-row game", caption: "Games and puzzles" },
  { src: diningRoom, alt: "Sunroom dining table with windsor chairs and lake-view windows", caption: "Dining room" },
  { src: diningRoom2, alt: "Round dining table and chairs by windows facing the lake", caption: "Dining room" },
  { src: kitchen, alt: "Kitchen with dark cabinets, white appliances and a wood floor", caption: "Kitchen" },
  { src: grandmasRoom, alt: "Bedroom with a white iron bed, blue dresser and a lake-view window", caption: "Bedroom 1 · Grandma's room" },
  { src: bedroom, alt: "Shiplap bedroom with a blue dresser and windows facing the lake", caption: "Bedroom 1 · Grandma's room" },
  { src: deskBedroom, alt: "Shiplap bedroom with an iron bed, a desk and anchor decor", caption: "Bedroom 2" },
  { src: bunkRoom, alt: "Attic bunk room with four beds in star quilts and anchor decor", caption: "Bedroom 3 · Bunk room" },
  { src: basementBunkRoom, alt: "Basement bedroom with a twin-over-full bunk bed and oars on the wall", caption: "Bedroom 4 · Basement bunk room" },
  { src: bathroom, alt: "View through a glass shower door into a bathroom with a vanity", caption: "Bathroom 1" },
  { src: bathroomGreen, alt: "Green bathroom with a vanity and a Go Jump in the Lake sign", caption: "Bathroom 1" },
  { src: bathroomVanity, alt: "Bathroom with an oak vanity and mosaic tile backsplash", caption: "Bathroom 2" },
  { src: laundryBath, alt: "Laundry room with washer, dryer and folded beach towels", caption: "Laundry" },
];
