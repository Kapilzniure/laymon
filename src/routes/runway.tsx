import { createFileRoute } from "@tanstack/react-router";
import { PageShell, useFlagship } from "@/components/store/FlagshipContext";
import { CatwalkRunway } from "@/components/CatwalkRunway";
import { OrbitAccessories } from "@/components/OrbitAccessories";

export const Route = createFileRoute("/runway")({
  head: () => ({
    meta: [{ title: "Runway Room — LAYMON®" }],
  }),
  component: RunwayRoomPage,
});

function RunwayRoomPage() {
  const { reduceMotion, addSingle, addFullLook, inspectProduct } = useFlagship();

  return (
    <PageShell>
      <CatwalkRunway
        reduceMotion={reduceMotion}
        onAddPiece={addSingle}
        onAddFullLook={addFullLook}
        onInspect={inspectProduct}
      />
      <OrbitAccessories reduceMotion={reduceMotion} onAddToBag={addSingle} />
    </PageShell>
  );
}
