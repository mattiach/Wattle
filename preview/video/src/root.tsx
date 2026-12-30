import { Composition, Folder } from "remotion";
import { Poster } from "./poster";
import { SCENES, TOTAL_FRAMES } from "./scenes";
import { FPS } from "./timeline";
import { Scene, Wattle } from "./wattle";

/** A scene without what comes before and after it. */
const Alone = ({ index }: { readonly index: number }) => {
  const scene = SCENES[index];
  if (!scene) {
    return null;
  }
  return (
    <Scene ground={scene.ground}>
      <scene.component />
    </Scene>
  );
};

const size = { fps: FPS, height: 1080, width: 1920 } as const;

export const RemotionRoot = () => (
  <>
    <Composition
      component={Wattle}
      durationInFrames={TOTAL_FRAMES}
      id="Wattle"
      {...size}
    />
    <Composition
      component={Poster}
      durationInFrames={1}
      id="Poster"
      {...size}
    />
    {/* Each scene on its own, for working on one without scrubbing the film. */}
    <Folder name="Scenes">
      {SCENES.map((scene, index) => (
        <Composition
          component={Alone}
          defaultProps={{ index }}
          durationInFrames={scene.length}
          id={scene.id}
          key={scene.id}
          {...size}
        />
      ))}
    </Folder>
  </>
);
