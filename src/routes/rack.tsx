import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PageShell, useFlagship } from "@/components/store/FlagshipContext";
import { ChromeRack } from "@/components/ChromeRack";

export const Route = createFileRoute("/rack")({
  head: () => ({
    meta: [{ title: "Hanging Rail Room — LAYMON®" }],
  }),
  component: RackRoomPage,
});

function RackRoomPage() {
  const { products, reduceMotion, addSingle, buyNow } = useFlagship();
  const navigate = useNavigate();

  return (
    <PageShell>
      <ChromeRack
        products={products}
        reduceMotion={reduceMotion}
        onAddToBag={addSingle}
        onBuyNow={buyNow}
        onOpenShopAll={() => navigate({ to: "/shop" })}
      />
    </PageShell>
  );
}
