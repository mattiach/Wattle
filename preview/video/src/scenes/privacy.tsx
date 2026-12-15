import { AppWindow } from "../components/app-window";
import { Backdrop } from "../components/backdrop";
import { FeatureLayout } from "../components/feature-layout";
import { Sfx } from "../components/sfx";
import { copy } from "../copy";
import { scenes } from "../timeline";

/** Bring the real privacy settings into focus. */
export const Privacy = () => (
  <Backdrop>
    <Sfx at={4} sound="whoosh" volume={0.2} />
    <FeatureLayout
      body={copy.privacy.footnote}
      eyebrow="Private by design"
      title="Your journal stays here."
    >
      <AppWindow
        duration={scenes.privacy}
        focus={[
          [50, 25],
          [50, 33],
        ]}
        shot="4.png"
        zoom={[1.1, 1.25]}
      />
    </FeatureLayout>
  </Backdrop>
);
