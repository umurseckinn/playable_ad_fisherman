import React from 'react';
import { Weight, Zap, Info } from 'lucide-react';
import { FishClass, OBJECT_MATRIX } from '../game/types';
import { t } from '@/lib/i18n';
import { AutoShrinkText } from '@/components/ui/AutoShrinkText';

interface InfoCardProps {
  entityKey: FishClass;
  onClose: () => void;
}

const ENTITY_DETAILS: Record<string, { story: string; effect: string }> = {
  bubble: {
    story: t('entities.bubble.story', "Bubble Fish drift near the surface like living lanterns. Their scales catch the light and shimmer with a glassy glow. Sailors say they gather when the sea is calm to mark safe water. They rarely travel alone, turning the surface into a floating constellation."),
    effect: t('entities.bubble.effect', "No special effect. A light, low-value catch.")
  },
  sakura: {
    story: t('entities.sakura.story', "Sakura Fish bloom in the shallows every spring tide. They move in soft, petal-like swirls that calm even rough waters. Old captains call them the ocean’s lucky charm because their trail points toward safe passages. Catching one is said to make the next journey kinder."),
    effect: t('entities.sakura.effect', "No special effect. Fast, light, and usually found in shallow water.")
  },
  zap: {
    story: t('entities.zap.story', "Zap Fish are born inside storm bands and carry the thunder with them. Their bodies spark when they turn, lighting the water in sudden flashes. Fisherfolk respect them because a single jolt can change a day’s haul. They never slow down unless the sea itself does."),
    effect: t('entities.zap.effect', "Shocks the boat for 3s, giving a 50% escape chance to other fish.")
  },
  candy: {
    story: t('entities.candy.story', "Candy Fish gather around warm currents where sweet kelp grows. Their bright colors are a warning to rivals and a beacon to divers. Some say their flavor can lighten the heart and the hull alike. A quiet shoal of Candy Fish often signals a rich mid-depth lane."),
    effect: t('entities.candy.effect', "Up to 3 catches. Each one reduces every stored item's weight by 1 kg.")
  },
  moon: {
    story: t('entities.moon.story', "Moon Fish glow whenever the night sky is clear. They glide with a slow rhythm, as if listening to tides only they can hear. Deep sailors believe they guard hidden paths between regions. When a Moon Fish rises, the whole sea seems to breathe slower."),
    effect: t('entities.moon.effect', "Slows all other fish by 40% for 10s.")
  },
  lava: {
    story: t('entities.lava.story', "Lava Fish swim through vents where the water boils. Their heat leaves a wake of shimmering air, and their presence makes metal creak. Legends claim they are forged in volcanic storms beneath the trench. Catching one feels like holding a living ember."),
    effect: t('entities.lava.effect', "Starts a burn that adds +1 kg per second for 5s, or 3s with Boat Lv. 3+.")
  },
  tide: {
    story: t('entities.tide.story', "Tide Fish race like torpedoes at the edge of storms. Their fins carve sharp lines through the current, and their speed startles even predators. Mariners track them to predict sudden shifts in water pressure. One wrong move and they vanish in the spray."),
    effect: t('entities.tide.effect', "Adds a short weight shake and has a 20% chance to drop one random stored item.")
  },
  leaf: {
    story: t('entities.leaf.story', "Leaf Fish are whispered about more than they are seen. They ride gentle eddies, light as drifting kelp, and vanish at the first sign of danger. Ancient crews believed a Leaf Fish ensures prosperity for the entire voyage. Its presence turns markets in your favor."),
    effect: t('entities.leaf.effect', "Increases fish value by 10% per catch, up to 3 stacks (+30% max).")
  },
  crystal: {
    story: t('entities.crystal.story', "Crystal Fish grow in slow caves where minerals bloom like flowers. Their bodies refract light into strange colors that shift with every turn. Merchants argue over their value because no two catches are the same. They are beauty and risk wrapped together."),
    effect: t('entities.crystal.effect', "Value shifts on catch: +50, 0, or -30 coins.")
  },
  galaxy: {
    story: t('entities.galaxy.story', "Galaxy Fish are said to swim between currents and stars. They blink out of sight and reappear in a blink, leaving only a trail of violet haze. Explorers chase them for luck, not just profit. If one finds you, the sea often rewards your courage."),
    effect: t('entities.galaxy.effect', "30% chance: +100 run coins. 30% chance: current fuel cost -10%. Otherwise no extra bonus.")
  },
  mushroom: {
    story: t('entities.mushroom.story', "Mushroom Fish drift through deep spores that glitter like snow. Their fins leave a faint fog that clings to the hull. Old journals describe them as “the harvest of the abyss.” When caught, their strange magic doubles a treasure already held."),
    effect: t('entities.mushroom.effect', "Doubles the value of one random item already in storage.")
  },
  king: {
    story: t('entities.king.story', "The King Fish is a living legend, and the sea goes quiet when it passes. Its scales are gold-tinted and heavy like forged armor. Small fish scatter at its wake, as if it commands the current. To haul one up is to claim a crown for the voyage."),
    effect: t('entities.king.effect', "Raises value gains by 20% and panics smaller fish.")
  },
  coral: {
    story: t('entities.coral.story', "Coral Reef clusters are silent guardians of the seabed. They gleam like bone and glass in the dim light. Hooks that touch them often return broken or tangled. Sailors treat them as sacred borders, not trophies."),
    effect: t('entities.coral.effect', "Breaks one fishing hook attempt on contact.")
  },
  sea_kelp: {
    story: t('entities.sea_kelp.story', "Sea Kelp sways like slow ribbons across the ocean floor. It looks gentle, but it can grip a line with surprising strength. Many hooks have been lost to its quiet drag. The wise let it pass and watch the current instead."),
    effect: t('entities.sea_kelp.effect', "Snags the line, forces a reel-in, breaks one normal hook attempt, and resets the combo.")
  },
  sea_kelp_horizontal: {
    story: t('entities.sea_kelp_horizontal.story', "Horizontal Kelp grows in flat sheets that hide in the silt. It can snag a line and pull it sideways without warning. Divers say it marks ancient flood paths across the seabed. A careful cast slips past; a rushed one gets caught."),
    effect: t('entities.sea_kelp_horizontal.effect', "Snags the line, forces a reel-in, breaks one normal hook attempt, and resets the combo.")
  },
  sea_rock: {
    story: t('entities.sea_rock.story', "Sea Rocks are the old bones of the coastline. They sit quietly until a line strikes them and snaps tension through the rod. Crews avoid them because they waste time and attempts. The sea keeps them as silent obstacles."),
    effect: t('entities.sea_rock.effect', "Hits the line hard, forces a reel-in, breaks one normal hook attempt, and resets the combo.")
  },
  sea_rock_large: {
    story: t('entities.sea_rock_large.story', "Large Sea Rocks are hidden reefs that rise like walls. Their mass can stop even a strong cast in its tracks. Captains chart them because they split currents in unpredictable ways. They never move, but they shape the whole hunt."),
    effect: t('entities.sea_rock_large.effect', "Acts like a brutal rock wall: it forces a reel-in, breaks one normal hook attempt, and resets the combo.")
  },
  gold_doubloon: {
    story: t('entities.gold_doubloon.story', "Gold Doubloons drift from shipwrecks like fallen stars. They shimmer in the dark and lure the greedy close to danger. Each one carries a story from a lost voyage. When you take one, the sea demands a heavier price."),
    effect: t('entities.gold_doubloon.effect', "A heavy catch worth level-scaled coins. Its value rises from 25 up to 240.")
  },
  whirlpool: {
    story: t('entities.whirlpool.story', "Whirlpools are wounds in the ocean, spinning faster than sight. They hum with a low roar that rattles the deck. Many crews have chased treasure into their spiral and never returned. Survive a whirlpool and the sea will remember your name."),
    effect: t('entities.whirlpool.effect', "Traps the hook for 3 spins, then may fling it out, force a reel-in with -3s, or release it.")
  },
  sunken_boat: {
    story: t('entities.sunken_boat.story', "Sunken Boats are tombs of old voyages. Their hulls creak in the current, and their shadows stretch far in the deep. They block clean lines and tempt reckless dives. Every wreck is a warning carved from history."),
    effect: t('entities.sunken_boat.effect', "Adds a heavy wreck, then rolls bonus loot: small fish, bonus coins, Tide/Candy, Moon/Lava, or a -10 coin bad roll.")
  },
  shark_skeleton: {
    story: t('entities.shark_skeleton.story', "Shark Skeletons drift like haunted relics through the deep. They tell a tale of battles fought and lost beneath the waves. Their jagged bones catch hooks and snag lines. A catch of bones brings only regret and a small penalty."),
    effect: t('entities.shark_skeleton.effect', "Costs 10 coins on contact, panics fish, and breaks a normal hook.")
  },
  env_bubbles: {
    story: t('entities.env_bubbles.story', "Bubbles rise in clusters from hidden vents. They look harmless, but they change the buoyancy of everything they touch. Divers chase them for the strange lift they give to gear. Catching one feels like the sea pushing you upward."),
    effect: t('entities.env_bubbles.effect', "Boosts hook speed for 5s and removes up to 2 kg from current stored weight.")
  },
  anchor: {
    story: t('entities.anchor.story', "Rusty Anchors sit half-buried on the seabed where forgotten ships once held their ground. They are not the same as the Anchor booster in your kit. Down here, they are dead weight, built only to snag lines and steal precious seconds from a run."),
    effect: t('entities.anchor.effect', "Snags the line for 2s and removes 2s from the timer on contact.")
  },
  shell: {
    story: t('entities.shell.story', "Sea Shells hide in soft sand, waiting for the gentle touch of a line. Some glow faintly, as if holding a secret light. Collectors prize them because each one holds a different story of the tide. They are small, but the sea often rewards the curious."),
    effect: t('entities.shell.effect', "Gives +20 run coins immediately and has a 25% chance to also grant Bubble or Sakura Fish.")
  }
};

const normalizeHex = (color: string) => {
  if (!color.startsWith('#')) return '#7dd3fc';
  if (color.length === 4) {
    return `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`;
  }
  return color.length === 7 ? color : '#7dd3fc';
};

const hexToRgb = (color: string) => {
  const hex = normalizeHex(color).slice(1);
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
  };
};

const rgba = (color: string, alpha: number) => {
  const { r, g, b } = hexToRgb(color);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const mixWithWhite = (color: string, ratio: number) => {
  const { r, g, b } = hexToRgb(color);
  const mix = (channel: number) => Math.round(channel + (255 - channel) * ratio);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
};

export const InfoCard: React.FC<InfoCardProps> = ({ entityKey, onClose }) => {
  const config = OBJECT_MATRIX[entityKey];
  const details = ENTITY_DETAILS[entityKey] || { story: "A deep sea mystery with no known record.", effect: "Unknown." };
  const isObstacle = Boolean(config.isObstacle);
  // Ultra-robust mapping that exactly mirrors Home.tsx paths
  const getEntityImagePath = (key: string): string => {
    // Exact mapping for environment items
    const envPaths: Record<string, string> = {
      coral: '/assets/environment/coral.png',
      sea_kelp: '/assets/environment/sea_kelp.png',
      sea_kelp_horizontal: '/assets/environment/sea_kelp.png',
      sea_rock: '/assets/environment/sea_rock.png',
      sea_rock_large: '/assets/environment/sea_rock.png',
      gold_doubloon: '/assets/environment/gold_doubloon.png',
      whirlpool: '/assets/environment/whirlpool.png',
      sunken_boat: '/assets/environment/sunken_boat.png',
      shark_skeleton: '/assets/environment/shark_skeleton.png',
      anchor: '/assets/environment/anchor.png',
      shell: '/assets/environment/shell.png',
      env_bubbles: '/assets/environment/bubbles.png'
    };

    if (envPaths[key]) return envPaths[key];
    
    // Everything else is a fish in /assets/fish/
    return `/assets/fish/${key}_fish.png`;
  };

  const imagePath = getEntityImagePath(entityKey);

  const colorMap: Record<string, string> = {
    bubble: '#E8F4FD', sakura: '#FDF0F5', zap: '#FFF6C7', candy: '#FFE5EE',
    moon: '#EEF2FF', lava: '#FFE3D6', crystal: '#EEE8FF', leaf: '#FFE9D6',
    tide: '#E6F4FF', coral: '#FFF3E0', gold_doubloon: '#FFF8E1', whirlpool: '#E1F5FE',
    sunken_boat: '#EFEBE9', shark_skeleton: '#FAFAFA', anchor: '#ECEFF1',
    shell: '#FFF3E0', env_bubbles: '#f0f9ff', king: '#FDF1D5', galaxy: '#EBE8FF',
    mushroom: '#FCECEC'
  };
  const accentColor = colorMap[entityKey] || '#F8FAFC';
  const glowColor = rgba(accentColor, 0.38);
  const glowStrong = rgba(accentColor, 0.6);
  const accentBorder = rgba(accentColor, 0.34);
  const darkText = '#05070b';
  const softText = 'rgba(5, 7, 11, 0.72)';
  const microLabelColor = 'rgba(5, 7, 11, 0.55)';
  const valueDisplay = entityKey === 'gold_doubloon'
    ? '25-240'
    : config.value.toString();
  const weightDisplay = `${config.weightMultiplier} kg`;

  const stats = [
    { label: t('common.type', 'Type'), value: isObstacle ? t('common.obstacle', 'Obstacle') : t('common.catchable', 'Catchable') },
    { label: t('common.speed', 'Speed'), value: `x${config.speedMultiplier}` },
    { label: t('common.weight', 'Weight'), value: weightDisplay },
    { label: t('common.value', 'Value'), value: valueDisplay },
    { label: t('common.radius', 'Radius'), value: `${config.radius}px` },
    { label: t('common.aspect', 'Aspect'), value: `${config.aspectRatio}` }
  ];

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-[360px] overflow-hidden rounded-[30px] border p-4 shadow-2xl font-black"
        style={{
          background: `linear-gradient(180deg, ${mixWithWhite(accentColor, 0.16)}, ${mixWithWhite(accentColor, 0.32)})`,
          borderColor: rgba(accentColor, 0.42),
          boxShadow: `0 0 28px ${rgba(accentColor, 0.18)}, 0 14px 38px rgba(0,0,0,0.55), inset 0 0 0 1px ${rgba(accentColor, 0.08)}`,
        }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 34%, rgba(255,255,255,0.26) 0%, ${rgba(accentColor, 0.18)} 22%, rgba(10,10,12,0) 68%)`,
          }}
        />
        <div
          className="pointer-events-none absolute inset-[1px] rounded-[29px]"
          style={{
            borderTop: '1px solid rgba(255,255,255,0.32)',
            background: 'linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0) 18%)',
          }}
        />
        <div className="mb-3">
          <div className="mx-auto mb-2 flex h-[112px] w-[112px] items-center justify-center">
            <img
              key={imagePath}
              src={imagePath}
              alt={config.names[0]}
              className="h-full w-full object-contain"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
            />
          </div>

          <h2
            className="mb-2 text-center font-black uppercase tracking-[0.04em]"
            style={{
              color: darkText,
              textShadow: `0 0 10px rgba(255,255,255,0.18)`,
            }}
          >
            <AutoShrinkText maxFontSize={28} minFontSize={16}>{config.names[0]}</AutoShrinkText>
          </h2>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <div
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-black"
              style={{
                borderColor: 'rgba(5,7,11,0.18)',
                color: darkText,
                background: 'rgba(255,255,255,0.18)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                boxShadow: `inset 0 1px 0 rgba(255,255,255,0.18), 0 0 12px ${rgba(accentColor, 0.12)}`,
              }}
            >
              <span>🪙</span>
              <span>{valueDisplay}</span>
            </div>
            <div
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-black"
              style={{
                borderColor: 'rgba(5,7,11,0.18)',
                color: darkText,
                background: 'rgba(255,255,255,0.18)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                boxShadow: `inset 0 1px 0 rgba(255,255,255,0.18), 0 0 12px ${rgba(accentColor, 0.12)}`,
              }}
            >
              <Weight size={12} />
              <span>{weightDisplay}</span>
            </div>
          </div>
        </div>

        <div
          className="relative grid grid-cols-3 gap-2 rounded-[18px] border px-3 py-2.5 mb-3 overflow-hidden"
          style={{
            borderColor: 'rgba(5,7,11,0.12)',
            background: 'rgba(255,255,255,0.14)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.22)`,
          }}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-px"
            style={{ background: `linear-gradient(90deg, transparent, ${rgba(accentColor, 0.2)}, transparent)` }}
          />
          {stats.map(stat => (
            <div key={stat.label} className="min-w-0">
              <div
                className="text-[9px] font-black uppercase tracking-[0.18em]"
                style={{ color: microLabelColor, textAlign: 'center' }}
              >
                {stat.label}
              </div>
              <div
                className="truncate text-center text-[12px] font-black"
                style={{
                  color: darkText,
                  textShadow: `0 0 10px rgba(255,255,255,0.18)`,
                }}
              >
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        <div
          className="relative rounded-[18px] border px-3 py-3 overflow-hidden"
          style={{
            borderColor: 'rgba(5,7,11,0.12)',
            background: 'rgba(255,255,255,0.14)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.22)`,
          }}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-px"
            style={{ background: `linear-gradient(90deg, transparent, ${rgba(accentColor, 0.18)}, transparent)` }}
          />
          <div className="flex items-center gap-2 mb-1.5">
            <Info size={13} style={{ color: accentColor }} />
            <span
              className="w-full text-center text-[10px] font-black uppercase tracking-[0.18em]"
              style={{ color: darkText }}
            >
              {t('common.story', 'Story')}
            </span>
          </div>
          <p
            className="mb-3 text-[11px] font-black leading-[1.45]"
            style={{ color: softText }}
          >
            {details.story}
          </p>

          <div
            className="my-2 h-px"
            style={{ background: `linear-gradient(90deg, transparent, ${rgba(accentColor, 0.25)}, transparent)` }}
          />

          <div className="flex items-center gap-2 mb-1.5">
            <Zap size={13} style={{ color: accentColor }} />
            <span
              className="w-full text-center text-[10px] font-black uppercase tracking-[0.18em]"
              style={{ color: darkText, textShadow: `0 0 9px rgba(255,255,255,0.14)` }}
            >
              {t('common.ability_effect', 'Ability / Effect')}
            </span>
          </div>
          <p
            className="text-[12px] font-black leading-[1.45]"
            style={{ color: darkText, textShadow: `0 0 10px rgba(255,255,255,0.16)` }}
          >
            {details.effect}
          </p>
        </div>

        <button
          onClick={onClose}
          className="mt-3 mx-auto block w-[72%] rounded-full border bg-transparent py-2.5 text-sm font-black uppercase tracking-[0.22em] transition-transform hover:scale-[1.01] active:scale-[0.99]"
          style={{
            color: darkText,
            borderColor: 'rgba(5,7,11,0.22)',
            background: 'rgba(255,255,255,0.1)',
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), 0 0 16px ${rgba(accentColor, 0.16)}`,
            textShadow: '0 0 10px rgba(255,255,255,0.16)',
          }}
        >
          {t('common.close', 'Close')}
        </button>
      </div>
    </div>
  );
};
