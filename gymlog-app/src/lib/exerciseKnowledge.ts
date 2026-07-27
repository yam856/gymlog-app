/**
 * Feature 3 — Exercise Knowledge Base & Form Cues.
 *
 * A static, offline-first coaching reference: target musculature, setup
 * angles, body-positioning rules, and execution/movement vectors (bar path,
 * push/pull direction) for every exercise in the seeded catalog.
 *
 * Deliberately a code-resident lookup rather than extra DB columns:
 *   - no migration or backfill needed for content that is editorial, not user data;
 *   - it ships in the client bundle, so the modal opens instantly mid-set
 *     even on gym wifi;
 *   - unknown or user-added exercises still get useful guidance via
 *     `composeGenericGuide`, which derives cues from muscle group + equipment.
 *
 * Keys match `prisma/seed.ts` exercise names, matched case/whitespace-insensitively.
 */
import type { EquipmentType, MuscleGroup } from '@/types';
import { patternForMuscleGroup, type MovementPattern } from './planner';

export interface FormGuide {
  /** Muscles doing the work, and those assisting. */
  targetMuscles: { primary: string[]; secondary: string[] };
  /** Bench/rack/machine angles and load setup before the first rep. */
  setup: string[];
  /** Body-positioning and bracing rules held throughout the set. */
  positioning: string[];
  /** Movement vectors: bar path, push/pull direction, range of motion. */
  execution: string[];
  /** Failure modes worth calling out. */
  commonMistakes: string[];
  /** True when composed from generic rules rather than authored per-exercise. */
  isGeneric: boolean;
}

type AuthoredGuide = Omit<FormGuide, 'isGeneric'>;

// ---------------------------------------------------------------------------
// Authored guides (keyed by catalog exercise name)
// ---------------------------------------------------------------------------

const AUTHORED_GUIDES: Record<string, AuthoredGuide> = {
  // --- Chest ---------------------------------------------------------------
  'Barbell Bench Press': {
    targetMuscles: { primary: ['Pectoralis major (sternal)'], secondary: ['Anterior deltoid', 'Triceps brachii'] },
    setup: ['Flat bench, bar racked at roughly mid-forearm height when lying down.', 'Grip 1.5x shoulder width; index finger inside the ring for most builds.'],
    positioning: [
      'Five points of contact: both feet, glutes, upper back, head on bench.',
      'Retract and depress the shoulder blades, then hold that position — the chest, not the shoulders, should be the highest point.',
      'Slight lower-back arch is fine; ribcage stays down, glutes stay on the bench.'
    ],
    execution: [
      'Bar path is a shallow J: lower to the lower chest / nipple line, press back up and slightly toward the face over the shoulder joint.',
      'Forearms vertical at the bottom, elbows tucked to roughly 45-75° from the torso — not flared to 90°.',
      'Touch the chest under control, press until elbows are locked without losing scapular retraction.'
    ],
    commonMistakes: ['Bouncing the bar off the chest.', 'Flaring elbows straight out, which shifts load onto the shoulder joint.', 'Lifting the hips to shorten the range.']
  },
  'Incline Barbell Bench Press': {
    targetMuscles: { primary: ['Pectoralis major (clavicular / upper)'], secondary: ['Anterior deltoid', 'Triceps brachii'] },
    setup: ['Bench angle 30-45°; past 45° the anterior deltoid takes over.', 'Grip slightly narrower than flat bench.'],
    positioning: ['Shoulder blades retracted and pinned against the pad.', 'Feet planted, hips stay in contact with the seat.'],
    execution: [
      'Lower to the upper chest / clavicle line, not the sternum.',
      'Bar path is close to vertical — the incline already provides the angle.',
      'Press up and very slightly back, keeping wrists stacked over elbows.'
    ],
    commonMistakes: ['Setting the bench too upright and turning it into a shoulder press.', 'Touching too low, which forces the elbows to flare.']
  },
  'Dumbbell Bench Press': {
    targetMuscles: { primary: ['Pectoralis major'], secondary: ['Anterior deltoid', 'Triceps brachii'] },
    setup: ['Flat bench; kick the dumbbells into position with the knees as you lie back.', 'Neutral-to-45° grip is easier on the shoulders than fully pronated.'],
    positioning: ['Shoulder blades retracted; elbows under the wrists at all times.', 'Feet flat and driving into the floor for stability.'],
    execution: [
      'Dumbbells travel in a shallow arc, converging slightly at the top without clanking.',
      'Lower until the upper arms are roughly level with the torso — deeper range than a barbell allows.',
      'Press along the same arc; resist the dumbbells drifting toward the head.'
    ],
    commonMistakes: ['Letting the dumbbells drift wide, loading the shoulder capsule.', 'Locking out and resting rather than keeping tension.']
  },
  'Dumbbell Fly': {
    targetMuscles: { primary: ['Pectoralis major'], secondary: ['Anterior deltoid'] },
    setup: ['Flat or slight incline bench; use noticeably lighter weight than pressing.', 'Start with dumbbells over the chest, palms facing each other.'],
    positioning: ['Shoulder blades retracted throughout.', 'Fix a soft elbow bend (~15-20°) and keep that angle constant — the elbow is a hinge you do not open or close.'],
    execution: [
      'Movement vector is a wide horizontal arc: think hugging a barrel.',
      'Lower until you feel a stretch across the chest, roughly at torso level — not below.',
      'Adduct the arms back together, squeezing the chest; stop just short of vertical to keep tension.'
    ],
    commonMistakes: ['Turning it into a press by bending and extending the elbows.', 'Going too deep and stressing the anterior shoulder.']
  },
  'Cable Chest Fly': {
    targetMuscles: { primary: ['Pectoralis major'], secondary: ['Anterior deltoid'] },
    setup: ['Pulleys set at or just above shoulder height for a mid-chest fly; high for a downward fly, low for an upward fly.', 'Step forward into a staggered stance so the cables stay under tension at the start.'],
    positioning: ['Slight forward torso lean, core braced.', 'Fixed soft elbow bend; shoulders down and back.'],
    execution: [
      'Sweep the handles along a horizontal arc until they meet or cross in front of the sternum.',
      'Cable tension is constant, so the peak-contraction squeeze at the midline is the point of the exercise.',
      'Return under control to a stretched position without letting the shoulders roll forward.'
    ],
    commonMistakes: ['Standing too far back so the stack bottoms out.', 'Using the torso to rock the weight through.']
  },
  'Push-Up': {
    targetMuscles: { primary: ['Pectoralis major'], secondary: ['Anterior deltoid', 'Triceps brachii', 'Core'] },
    setup: ['Hands slightly wider than shoulders, roughly under the nipple line, not under the face.'],
    positioning: [
      'Body is one rigid plank: glutes and abs braced, ribcage down, neck neutral.',
      'Shoulder blades free to move — do not pin them; let them retract on the way down.'
    ],
    execution: [
      'Elbows track back at about 45° to the torso, not straight out sideways.',
      'Lower until the chest is a fist off the floor, then push the floor away.',
      'Push-up is a moving plank — the hips must not sag or pike.'
    ],
    commonMistakes: ['Hips sagging or rising first.', 'Head reaching for the floor ahead of the chest.', 'Partial range of motion.']
  },
  'Machine Chest Press': {
    targetMuscles: { primary: ['Pectoralis major'], secondary: ['Anterior deltoid', 'Triceps brachii'] },
    setup: ['Adjust the seat so the handles sit at mid-chest height — this sets the press angle.', 'Handles should start at or just behind the chest line for a full stretch.'],
    positioning: ['Back and shoulders flat against the pad; shoulder blades retracted.', 'Feet planted; avoid pushing with the legs.'],
    execution: ['Press straight out along the machine track, elbows under the wrists.', 'Stop just short of full lockout to keep the chest loaded.', 'Control the return until you feel the chest stretch.'],
    commonMistakes: ['Seat too high or low, turning it into a shoulder or decline press.', 'Shrugging the shoulders forward at lockout.']
  },

  // --- Back ----------------------------------------------------------------
  Deadlift: {
    targetMuscles: { primary: ['Erector spinae', 'Gluteus maximus', 'Hamstrings'], secondary: ['Latissimus dorsi', 'Trapezius', 'Forearm flexors', 'Quadriceps'] },
    setup: ['Bar over mid-foot, roughly 2-3 cm from the shins.', 'Hip-width stance, grip just outside the knees.'],
    positioning: [
      'Hinge to the bar: push the hips back, shins near vertical, shoulders slightly ahead of the bar.',
      'Neutral spine from tailbone to head — brace as if about to be punched.',
      'Pull the lats down and back to "put the shoulders in the back pockets" and lock the bar against the body.'
    ],
    execution: [
      'Bar path is a straight vertical line — anything else is wasted force.',
      'Take the slack out, then push the floor away; hips and shoulders rise together off the ground.',
      'Once past the knees, drive the hips forward to finish; do not lean back or shrug at the top.'
    ],
    commonMistakes: ['Bar drifting away from the shins.', 'Hips shooting up first, turning it into a stiff-leg pull.', 'Rounding into lumbar flexion under load.']
  },
  'Barbell Row': {
    targetMuscles: { primary: ['Latissimus dorsi', 'Rhomboids', 'Middle trapezius'], secondary: ['Biceps brachii', 'Posterior deltoid', 'Erector spinae'] },
    setup: ['Bar over mid-foot; grip just outside shoulder width, pronated.', 'Hinge to roughly a 15-45° torso angle above horizontal and hold it.'],
    positioning: ['Neutral spine, braced core, knees softly bent.', 'Torso angle is fixed — it must not rise as the set gets hard.'],
    execution: [
      'Pull vector is up and back toward the lower ribs / upper abdomen, not toward the chest.',
      'Lead with the elbows and drive them past the torso; finish by squeezing the shoulder blades together.',
      'Lower under control to full arm extension, letting the lats stretch.'
    ],
    commonMistakes: ['Using torso English to heave the bar (turning it into a jerk-row).', 'Pulling to the chest with flared elbows, which becomes a rear-delt row.', 'Shrugging instead of retracting.']
  },
  'Pull-Up': {
    targetMuscles: { primary: ['Latissimus dorsi'], secondary: ['Biceps brachii', 'Rhomboids', 'Lower trapezius', 'Core'] },
    setup: ['Pronated grip, hands just outside shoulder width.'],
    positioning: ['Start from a dead hang with the shoulders actively depressed (not passively slumped).', 'Ribcage down, slight hollow-body; legs together or knees bent, no kipping.'],
    execution: [
      'Pull the elbows down and in toward the ribcage — think "elbows into the back pockets", not "chin over bar".',
      'Chest rises to meet the bar; a slight backward torso lean at the top is correct.',
      'Lower all the way to a full hang under control for the stretch.'
    ],
    commonMistakes: ['Shrugging up with the shoulders instead of depressing them first.', 'Half reps at the bottom, skipping the hardest range.', 'Swinging/kipping to generate momentum.']
  },
  'Lat Pulldown': {
    targetMuscles: { primary: ['Latissimus dorsi'], secondary: ['Biceps brachii', 'Rhomboids', 'Lower trapezius'] },
    setup: ['Thigh pad snug enough that the hips stay down.', 'Grip roughly 1.5x shoulder width, pronated.'],
    positioning: ['Torso leaned back 15-30° and held constant.', 'Chest up, shoulders depressed before the first rep.'],
    execution: [
      'Pull the bar down toward the upper chest along a line just in front of the face.',
      'Drive the elbows down and slightly back; the bar follows the elbows.',
      'Control the eccentric until the arms are fully extended and the shoulders rise slightly under the stretch.'
    ],
    commonMistakes: ['Rocking the torso to build momentum.', 'Pulling behind the neck.', 'Letting the elbows flare forward, which recruits the biceps over the lats.']
  },
  'Seated Cable Row': {
    targetMuscles: { primary: ['Latissimus dorsi', 'Rhomboids', 'Middle trapezius'], secondary: ['Biceps brachii', 'Posterior deltoid'] },
    setup: ['Knees softly bent, feet braced on the platform.', 'Neutral or close grip handle for lat emphasis; wide bar for upper back.'],
    positioning: ['Torso near vertical; allow only a few degrees of forward lean in the stretch.', 'Chest up, lumbar spine neutral — no rounding at the front of the rep.'],
    execution: [
      'Pull horizontally to the lower ribs, elbows brushing past the sides.',
      'Retract the shoulder blades at the finish and hold briefly.',
      'Let the arms extend fully and the shoulder blades protract on the return without rounding the low back.'
    ],
    commonMistakes: ['Leaning far back and rowing with the hips.', 'Yanking with the arms while the shoulder blades never move.']
  },
  'Dumbbell Row': {
    targetMuscles: { primary: ['Latissimus dorsi', 'Rhomboids'], secondary: ['Biceps brachii', 'Posterior deltoid', 'Core'] },
    setup: ['One hand and same-side knee on the bench, or a staggered standing stance with a hand on the rack.', 'Torso roughly parallel to the floor.'],
    positioning: ['Flat back, hips square — resist the urge to open the shoulders toward the ceiling.', 'Supporting arm holds position; it should not push the torso up.'],
    execution: [
      'Pull the dumbbell up and back toward the hip, along the side of the torso.',
      'Elbow travels past the ribcage; finish with a shoulder-blade squeeze.',
      'Lower to a full stretch, letting the shoulder blade protract.'
    ],
    commonMistakes: ['Rotating the torso to lift more weight.', 'Pulling straight up to the armpit like an upright row.']
  },
  'T-Bar Row': {
    targetMuscles: { primary: ['Latissimus dorsi', 'Rhomboids', 'Middle trapezius'], secondary: ['Biceps brachii', 'Erector spinae'] },
    setup: ['Chest pad (if available) set so the top edge sits just below the collarbone.', 'Neutral close grip; feet planted hip-width.'],
    positioning: ['Hinged torso, roughly 45° or supported on the pad.', 'Braced core, neutral spine held for the whole set.'],
    execution: ['Row along the torso toward the lower chest / upper abdomen.', 'Elbows stay tight to the body; drive them back past the ribs.', 'Full extension at the bottom without letting the low back round.'],
    commonMistakes: ['Bouncing the plates off the floor.', 'Standing up out of the hinge as fatigue sets in.']
  },

  // --- Shoulders -----------------------------------------------------------
  'Overhead Press': {
    targetMuscles: { primary: ['Anterior deltoid', 'Lateral deltoid'], secondary: ['Triceps brachii', 'Upper trapezius', 'Core'] },
    setup: ['Bar racked at upper-chest height; grip just outside shoulder width.', 'Bar rests on the front delts / clavicle shelf, wrists stacked over elbows.'],
    positioning: [
      'Feet hip-width, glutes and abs braced hard — the torso is the platform.',
      'Ribcage down; do not let the lumbar spine hyperextend to fake overhead range.',
      'Elbows slightly in front of the bar at the start, not flared out to the sides.'
    ],
    execution: [
      'Bar path is vertical over the mid-foot. To achieve that, pull the head back as the bar passes the face, then push the head "through the window" at the top.',
      'Finish with the bar over the crown of the head, biceps by the ears, shoulders shrugged up.',
      'Lower along the same line back to the clavicle shelf.'
    ],
    commonMistakes: ['Pressing the bar forward around the head, which stalls the lift.', 'Leaning back into lumbar extension instead of bracing.', 'Stopping short of a locked, stacked overhead position.']
  },
  'Dumbbell Shoulder Press': {
    targetMuscles: { primary: ['Anterior deltoid', 'Lateral deltoid'], secondary: ['Triceps brachii', 'Upper trapezius'] },
    setup: ['Seated with the backrest near vertical (80-90°) for the strictest version.', 'Start with dumbbells at ear height, elbows at roughly 45° from the torso.'],
    positioning: ['Back against the pad, ribcage down, core braced.', 'Wrists stacked directly over elbows throughout.'],
    execution: [
      'Press up and slightly inward — the dumbbells converge but never touch.',
      'Elbows stay in the scapular plane (~30-45° forward of straight sideways), which is the shoulder-friendly path.',
      'Lower until the upper arms are level with the shoulders, then reverse.'
    ],
    commonMistakes: ['Flaring the elbows fully to the sides.', 'Arching the low back to complete the last reps.']
  },
  'Lateral Raise': {
    targetMuscles: { primary: ['Lateral deltoid'], secondary: ['Anterior deltoid', 'Supraspinatus', 'Upper trapezius'] },
    setup: ['Light dumbbells; standing or seated with a slight forward torso lean.', 'Start with the dumbbells just in front of the thighs, soft elbow bend.'],
    positioning: ['Shoulders depressed — actively pull them away from the ears before starting.', 'Torso still; the movement is at the shoulder only.'],
    execution: [
      'Raise along a wide arc out to the sides, leading with the elbows, stopping at shoulder height.',
      'Keep a slight internal-to-neutral rotation (pinky marginally high, as if pouring a jug) rather than thumbs up.',
      'Lower slowly — the eccentric is where most of the growth stimulus lives.'
    ],
    commonMistakes: ['Swinging with the hips.', 'Shrugging so the traps take over.', 'Going above shoulder height, handing the work to the traps.']
  },
  'Face Pull': {
    targetMuscles: { primary: ['Posterior deltoid', 'Rhomboids'], secondary: ['External rotators (rotator cuff)', 'Middle trapezius'] },
    setup: ['Rope attachment set at or slightly above face height.', 'Take an overhand (thumbs-back) grip on the rope ends and step back to tension.'],
    positioning: ['Tall chest, shoulders down, athletic stance with a slight backward lean.', 'Upper arms should end up roughly parallel to the floor.'],
    execution: [
      'Pull the rope toward the forehead/eyes while separating the hands outward.',
      'Finish in external rotation — hands beside the ears, knuckles back, elbows level with the shoulders.',
      'Return slowly, letting the shoulder blades protract without the shoulders rolling forward.'
    ],
    commonMistakes: ['Going too heavy and rowing to the chest instead of the face.', 'Skipping the external rotation, which is the whole point.']
  },
  'Arnold Press': {
    targetMuscles: { primary: ['Anterior deltoid', 'Lateral deltoid'], secondary: ['Triceps brachii', 'Upper trapezius'] },
    setup: ['Seated with a near-vertical backrest; moderate weight — rotation under load is demanding.', 'Start with palms facing you, dumbbells in front of the chin.'],
    positioning: ['Back against the pad, core braced, elbows tucked in front of the torso at the start.'],
    execution: [
      'Rotate the palms outward as the elbows sweep out and up; by the halfway point the palms face forward.',
      'Continue pressing overhead along a converging vertical path.',
      'Reverse the rotation exactly on the way down — the descent mirrors the ascent.'
    ],
    commonMistakes: ['Rotating after the press instead of during it.', 'Using loads that force the low back to arch.']
  },
  'Machine Shoulder Press': {
    targetMuscles: { primary: ['Anterior deltoid', 'Lateral deltoid'], secondary: ['Triceps brachii'] },
    setup: ['Seat height set so the handles start at roughly ear/shoulder height.', 'Grip the handles with wrists stacked over elbows.'],
    positioning: ['Back flat against the pad; ribcage down.', 'Feet planted for a stable base.'],
    execution: ['Press vertically along the machine track to a near lockout.', 'Lower until the upper arms reach shoulder level.', 'Keep continuous tension; avoid resting at the bottom stops.'],
    commonMistakes: ['Seat too low, forcing an unnecessarily deep and uncomfortable start.', 'Rounding the low back off the pad.']
  },

  // --- Biceps --------------------------------------------------------------
  'Barbell Curl': {
    targetMuscles: { primary: ['Biceps brachii'], secondary: ['Brachialis', 'Brachioradialis', 'Forearm flexors'] },
    setup: ['Shoulder-width supinated grip on a straight or EZ bar.'],
    positioning: ['Elbows pinned at the sides and slightly in front of the torso.', 'Ribcage down, glutes and abs braced so the torso cannot swing.'],
    execution: [
      'Curl along an arc driven purely by elbow flexion — the upper arm barely moves.',
      'Supinate fully and squeeze at the top without letting the elbows drift forward into a front raise.',
      'Lower to full elbow extension under control.'
    ],
    commonMistakes: ['Swinging the torso and using hip drive.', 'Letting the elbows travel forward at the top, unloading the biceps.', 'Cutting the bottom range short.']
  },
  'Dumbbell Curl': {
    targetMuscles: { primary: ['Biceps brachii'], secondary: ['Brachialis', 'Forearm flexors'] },
    setup: ['Standing or seated; dumbbells at arms length, palms forward or neutral to start.'],
    positioning: ['Elbows at the sides, shoulders down and back.', 'Torso motionless — alternate arms if that helps you stay strict.'],
    execution: [
      'Flex the elbow through an arc, supinating the palm upward as you rise if starting neutral.',
      'Peak contraction with the pinky slightly higher than the thumb.',
      'Full extension at the bottom; resist the descent.'
    ],
    commonMistakes: ['Rocking the shoulders forward to start each rep.', 'Only working the top half of the range.']
  },
  'Hammer Curl': {
    targetMuscles: { primary: ['Brachialis', 'Brachioradialis'], secondary: ['Biceps brachii'] },
    setup: ['Neutral (thumbs-up) grip held for the entire set.'],
    positioning: ['Elbows tight to the sides, torso rigid.'],
    execution: ['Curl straight up along the side of the body, wrist locked neutral.', 'Bring the thumb toward the shoulder; the neutral grip is what biases the brachialis.', 'Lower under control to full extension.'],
    commonMistakes: ['Rotating into a supinated curl mid-rep.', 'Using momentum from the shoulders.']
  },
  'Cable Curl': {
    targetMuscles: { primary: ['Biceps brachii'], secondary: ['Brachialis', 'Forearm flexors'] },
    setup: ['Low pulley with a straight or EZ bar; stand one step back from the pulley.'],
    positioning: ['Elbows fixed at the sides, torso upright and braced.'],
    execution: ['Curl up along an arc; cable tension stays constant so there is no easy top position.', 'Squeeze at peak flexion, then resist the pull all the way back to extension.'],
    commonMistakes: ['Standing too close, so tension dies at the bottom.', 'Leaning back to assist.']
  },
  'Preacher Curl': {
    targetMuscles: { primary: ['Biceps brachii (short head)'], secondary: ['Brachialis'] },
    setup: ['Pad angle roughly 45°; adjust the seat so the armpits sit snug over the top of the pad.'],
    positioning: ['Upper arms flat on the pad for the entire set — the pad removes any chance of cheating.', 'Chest against the pad, shoulders down.'],
    execution: ['Curl from full extension to full flexion, elbows glued to the pad.', 'The stretched bottom position is the hard part — control it, do not drop into it.'],
    commonMistakes: ['Lifting the elbows off the pad at the top.', 'Bouncing out of the fully extended position, which strains the elbow.']
  },

  // --- Triceps -------------------------------------------------------------
  'Triceps Pushdown': {
    targetMuscles: { primary: ['Triceps brachii (lateral & medial heads)'], secondary: ['Anconeus'] },
    setup: ['High pulley with a rope or straight bar; stand close enough that the cable runs nearly vertical.'],
    positioning: ['Slight forward torso lean, core braced.', 'Upper arms pinned against the ribcage — elbows are the only joint that moves.'],
    execution: [
      'Push straight down and slightly back, extending to a full lockout.',
      'With a rope, spread the ends apart at the bottom for extra contraction.',
      'Let the forearms return to roughly 90° or a little past, without the elbows drifting up.'
    ],
    commonMistakes: ['Elbows flaring away from the torso.', 'Adding a torso dip to press heavier weight.', 'Stopping short of lockout.']
  },
  'Skull Crusher': {
    targetMuscles: { primary: ['Triceps brachii (long head)'], secondary: ['Triceps brachii (lateral head)'] },
    setup: ['Flat bench, EZ bar preferred to spare the wrists; grip roughly shoulder width.', 'Start with the arms angled slightly back from vertical, not straight up.'],
    positioning: ['Shoulder blades retracted, feet planted.', 'Upper arms held at that fixed backward angle — keeping tension on the long head.'],
    execution: [
      'Hinge only at the elbow; lower the bar toward the forehead or just behind the crown.',
      'Elbows point at the ceiling and stay narrow; they must not flare out.',
      'Extend back to lockout without letting the upper arms swing forward.'
    ],
    commonMistakes: ['Turning it into a close-grip press by moving the shoulders.', 'Flaring the elbows, shifting load off the triceps.']
  },
  'Overhead Triceps Extension': {
    targetMuscles: { primary: ['Triceps brachii (long head)'], secondary: ['Triceps brachii (lateral & medial heads)'] },
    setup: ['Seated with back support, or standing with a braced core; one heavy dumbbell held with both hands, or a rope on a low pulley.'],
    positioning: ['Upper arms vertical beside the ears and held there.', 'Ribcage down — the overhead position tempts the low back to arch.'],
    execution: [
      'Lower behind the head until you feel a deep stretch in the long head, elbows pointing forward.',
      'Extend straight up to lockout; the elbows stay narrow and do not travel forward.',
      'The overhead position is what puts the long head under stretch — that stretch is the reason to do this variation.'
    ],
    commonMistakes: ['Elbows flaring wide.', 'Letting the upper arms drift forward to make it easier.', 'Hyperextending the lumbar spine.']
  },
  Dips: {
    targetMuscles: { primary: ['Triceps brachii', 'Pectoralis major (lower)'], secondary: ['Anterior deltoid', 'Core'] },
    setup: ['Parallel bars roughly shoulder width; support yourself at lockout with depressed shoulders.'],
    positioning: [
      'Torso vertical with legs slightly forward for a triceps bias; lean forward 20-30° for a chest bias.',
      'Shoulders actively depressed — never let them ride up toward the ears at the bottom.'
    ],
    execution: [
      'Lower by bending the elbows straight back, keeping them close to the body.',
      'Descend until the upper arms are roughly parallel to the floor — deeper only if the shoulders tolerate it.',
      'Press straight up along the same line to lockout.'
    ],
    commonMistakes: ['Dropping too deep and shrugging into the shoulders.', 'Bouncing at the bottom.', 'Flaring the elbows wide.']
  },
  'Close-Grip Bench Press': {
    targetMuscles: { primary: ['Triceps brachii'], secondary: ['Pectoralis major', 'Anterior deltoid'] },
    setup: ['Flat bench; grip roughly shoulder width — narrower than that stresses the wrists without adding triceps work.'],
    positioning: ['Shoulder blades retracted, five points of contact.', 'Elbows tucked close to the ribcage.'],
    execution: ['Lower the bar to the lower chest / upper abdomen with the forearms vertical.', 'Bar path is near-vertical, slightly up and back to lockout.', 'Keep the elbows tucked the whole way; the triceps drive lockout.'],
    commonMistakes: ['Gripping so narrow the wrists bend back painfully.', 'Flaring the elbows, which converts it back into a chest press.']
  },

  // --- Legs ----------------------------------------------------------------
  'Back Squat': {
    targetMuscles: { primary: ['Quadriceps', 'Gluteus maximus'], secondary: ['Adductors', 'Hamstrings', 'Erector spinae', 'Core'] },
    setup: ['Rack the bar at roughly mid-chest height; safeties just below squat depth.', 'High bar: on the traps. Low bar: across the rear delt shelf, which requires a more forward torso lean.'],
    positioning: [
      'Feet shoulder-to-hip width, toes out 15-30°.',
      'Big breath into the belly, brace 360° around the trunk, ribcage stacked over the pelvis.',
      'Knees track over the middle of the foot — actively push them out against the arches, do not let them cave.'
    ],
    execution: [
      'Bar path is vertical over the mid-foot; hips and knees bend together so the bar stays over that line.',
      'Descend to at least the hip crease level with the top of the knee, as deep as you can keep a neutral spine.',
      'Drive up through the whole foot — mid-foot and heel — leading with the chest, not the hips.'
    ],
    commonMistakes: ['Knees caving inward under load.', 'Hips shooting up first out of the hole ("good-morning" squat).', 'Heels lifting or weight rolling onto the toes.', 'Losing the brace and rounding the lower back at depth.']
  },
  'Front Squat': {
    targetMuscles: { primary: ['Quadriceps'], secondary: ['Gluteus maximus', 'Erector spinae', 'Core', 'Upper back'] },
    setup: ['Bar in a front rack across the front delts and clavicle, fingers under the bar; elbows high.', 'Slightly narrower stance than back squat, toes moderately out.'],
    positioning: [
      'Torso as upright as possible — the anterior load punishes any forward lean.',
      'Elbows must stay high through the whole rep; dropping them dumps the bar forward.',
      'Braced core, ribcage down.'
    ],
    execution: ['Bar path vertical over the mid-foot.', 'Sit straight down between the hips, knees traveling forward over the toes.', 'Drive up keeping the elbows and chest high.'],
    commonMistakes: ['Elbows dropping, causing the bar to roll forward.', 'Wrist pain from gripping too hard instead of letting the bar rest on the shoulders.']
  },
  'Leg Press': {
    targetMuscles: { primary: ['Quadriceps', 'Gluteus maximus'], secondary: ['Adductors', 'Hamstrings'] },
    setup: ['Seat/backrest angled so that at the bottom the knees reach roughly 90° or a little past without the pelvis tucking.', 'Feet shoulder-width, mid-foot on the platform; higher placement biases glutes/hamstrings, lower biases quads.'],
    positioning: ['Whole back and hips flat against the pad.', 'Knees track in line with the toes.'],
    execution: [
      'Push along the sled track, extending to just short of a locked knee.',
      'Lower until the thighs approach the torso, stopping before the lower back rounds off the pad (posterior pelvic tilt).',
      'Force goes through the mid-foot; the heels never lift.'
    ],
    commonMistakes: ['Going so deep the tailbone lifts and the lumbar spine rounds.', 'Snapping into full knee lockout.', 'Hands pulling on the knees.']
  },
  'Romanian Deadlift': {
    targetMuscles: { primary: ['Hamstrings', 'Gluteus maximus'], secondary: ['Erector spinae', 'Latissimus dorsi', 'Forearm flexors'] },
    setup: ['Start standing, bar at hip height (from a rack or after a deadlift).', 'Hip-width stance, grip just outside the thighs.'],
    positioning: [
      'Knees softly bent and then held at that angle — this is a hip hinge, not a squat.',
      'Neutral spine, lats engaged to keep the bar tight to the legs.',
      'Weight over the mid-foot, shins vertical.'
    ],
    execution: [
      'Push the hips straight back; the bar slides down the thighs staying in contact with the legs.',
      'Lower only as far as the hamstrings allow with a neutral spine — usually mid-shin — then reverse.',
      'Finish by driving the hips forward; squeeze the glutes without hyperextending the low back.'
    ],
    commonMistakes: ['Bending the knees more as you descend (turning it into a deadlift).', 'Bar drifting forward away from the legs.', 'Chasing depth by rounding the spine.']
  },
  'Leg Extension': {
    targetMuscles: { primary: ['Quadriceps (esp. rectus femoris & vastus group)'], secondary: [] },
    setup: ['Align the knee joint with the machine pivot point — this is the single most important adjustment.', 'Shin pad just above the ankle, backrest set so the thighs are fully supported.'],
    positioning: ['Sit back against the pad; hold the handles to keep the hips down.', 'Do not let the hips lift off the seat at the top.'],
    execution: ['Extend the knees to full lockout and pause briefly for peak contraction.', 'Lower under control through the full range without letting the plates rest.'],
    commonMistakes: ['Knee misaligned with the pivot, putting shear through the joint.', 'Using the hips to swing the weight up.', 'Slamming the stack down on the eccentric.']
  },
  'Leg Curl': {
    targetMuscles: { primary: ['Hamstrings'], secondary: ['Gastrocnemius', 'Gluteus maximus'] },
    setup: ['Knee joint aligned with the machine pivot; pad just above the heels.', 'Seated version: thigh pad locked snug so the hips cannot lift.'],
    positioning: ['Hips stay flat on the pad or bench — resist the urge to lift them for leverage.', 'Toes can be dorsiflexed (pulled toward the shin) to keep the calves out of it.'],
    execution: ['Curl the heels toward the glutes through the full range.', 'Squeeze at peak flexion, then resist the eccentric all the way to extension.'],
    commonMistakes: ['Hips popping up to help.', 'Only doing the middle third of the range.', 'Letting the weight drop back.']
  },
  'Walking Lunge': {
    targetMuscles: { primary: ['Quadriceps', 'Gluteus maximus'], secondary: ['Hamstrings', 'Adductors', 'Core'] },
    setup: ['Dumbbells at the sides, or bodyweight to learn the pattern.', 'Clear a lane long enough for the full set.'],
    positioning: ['Torso upright, ribcage stacked, gaze forward.', 'Step length such that both knees reach roughly 90° at the bottom.'],
    execution: [
      'Step forward, plant the whole foot, then lower straight down until the trail knee is just off the floor.',
      'Drive through the front foot to stand, bringing the trail leg through to the next step.',
      'A more upright torso biases the quads; a slight forward lean biases the glutes.'
    ],
    commonMistakes: ['Steps too short, which slams the knee forward over the toes.', 'Pushing off the back foot instead of driving through the front leg.', 'Front knee caving inward.']
  },
  'Bulgarian Split Squat': {
    targetMuscles: { primary: ['Quadriceps', 'Gluteus maximus'], secondary: ['Adductors', 'Hamstrings', 'Core'] },
    setup: ['Rear foot on a bench roughly knee height, laces or toes down.', 'Front foot far enough forward that the front shin stays near vertical at depth.'],
    positioning: ['Hips square, torso upright (quad bias) or slightly hinged forward (glute bias).', 'Front knee tracks over the mid-foot.'],
    execution: ['Descend straight down until the rear knee nearly touches the floor.', 'Drive vertically through the front foot; the rear leg only balances.', 'Keep roughly 80-90% of the load on the front leg throughout.'],
    commonMistakes: ['Stance too short, pushing the front knee far past the toes.', 'Pushing off the rear foot.', 'Losing balance from setting the rear foot too high.']
  },
  'Calf Raise': {
    targetMuscles: { primary: ['Gastrocnemius', 'Soleus'], secondary: [] },
    setup: ['Balls of the feet on the platform edge, heels free to travel below.', 'Standing loads the gastrocnemius; seated (knees bent) biases the soleus.'],
    positioning: ['Knees nearly straight for standing variants and held there.', 'Ankles neutral — do not let them roll inward or outward.'],
    execution: ['Drive up onto the toes to full plantarflexion and pause at the top.', 'Lower slowly to a deep heel-below-toes stretch and pause there too.', 'Range of motion, not bounce, is what grows calves.'],
    commonMistakes: ['Short bouncy reps.', 'Bending the knees to bounce the weight up.', 'Skipping the bottom stretch.']
  },

  // --- Glutes --------------------------------------------------------------
  'Hip Thrust': {
    targetMuscles: { primary: ['Gluteus maximus'], secondary: ['Hamstrings', 'Quadriceps', 'Core'] },
    setup: ['Upper back / shoulder blades on a bench roughly 30-40 cm high; bar across the hips with a pad.', 'Feet planted so the shins are vertical at the top of the rep.'],
    positioning: [
      'Chin tucked and ribcage down; the movement is hip extension only, not lumbar extension.',
      'Knees track out over the feet.'
    ],
    execution: [
      'Drive the hips vertically until the torso and thighs form a straight line.',
      'Finish with a hard glute squeeze and a posterior pelvic tilt — not a back arch.',
      'Lower under control to a full hip flexion stretch without dumping the load.'
    ],
    commonMistakes: ['Hyperextending the lumbar spine instead of finishing with the glutes.', 'Feet too far forward, turning it into a hamstring exercise.', 'Neck cranked back to watch the bar.']
  },
  'Cable Kickback': {
    targetMuscles: { primary: ['Gluteus maximus'], secondary: ['Hamstrings'] },
    setup: ['Ankle strap on a low pulley; stand facing the stack, holding the frame for support.'],
    positioning: ['Slight forward torso lean, hips square, standing leg softly bent.', 'Core braced so the low back does not arch.'],
    execution: ['Drive the working leg back and slightly up along an arc, extending the hip.', 'Stop where the hip reaches full extension — going further arches the spine, it does not work the glute.', 'Return under control against the cable.'],
    commonMistakes: ['Arching the low back to fake extra range.', 'Rotating the hips open.', 'Using too much weight and swinging.']
  },
  'Glute Bridge': {
    targetMuscles: { primary: ['Gluteus maximus'], secondary: ['Hamstrings', 'Core'] },
    setup: ['Lie on your back, feet flat and heels roughly a hand-span from the glutes.'],
    positioning: ['Ribcage down, abs braced, chin tucked.', 'Knees shoulder-width and tracking out.'],
    execution: ['Push through the heels and lift the hips until the torso and thighs align.', 'Squeeze the glutes at the top with a slight posterior pelvic tilt.', 'Lower until just above the floor to keep tension.'],
    commonMistakes: ['Arching the low back rather than extending the hips.', 'Pushing through the toes.']
  },

  // --- Core ----------------------------------------------------------------
  Plank: {
    targetMuscles: { primary: ['Rectus abdominis', 'Transverse abdominis'], secondary: ['Obliques', 'Gluteus maximus', 'Anterior deltoid'] },
    setup: ['Forearms on the floor, elbows directly under the shoulders; feet hip-width.'],
    positioning: [
      'Straight line from ear to ankle: neutral neck, ribcage pulled down, pelvis tucked slightly under.',
      'Glutes and quads squeezed hard — a plank is full-body tension, not a rest position.'
    ],
    execution: ['Push the forearms into the floor and pull the elbows toward the toes to increase abdominal tension.', 'Breathe shallowly but continuously; do not hold your breath.', 'End the set when the hips start to sag — quality beats duration.'],
    commonMistakes: ['Hips sagging into lumbar extension.', 'Piking the hips up to reduce the load.', 'Holding limp for time instead of maximizing tension.']
  },
  'Hanging Leg Raise': {
    targetMuscles: { primary: ['Rectus abdominis (lower)', 'Hip flexors'], secondary: ['Obliques', 'Forearm flexors', 'Latissimus dorsi'] },
    setup: ['Hang from a bar with an overhand grip, shoulders actively engaged.'],
    positioning: ['Ribcage down, pelvis slightly tucked before the first rep.', 'No swinging — pause between reps if you start to pendulum.'],
    execution: [
      'Raise the legs by curling the pelvis toward the ribcage, not just by flexing the hips.',
      'Lift to at least hip height; higher (toes toward the bar) if you can keep the lumbar spine from arching.',
      'Lower slowly and stop just before the pelvis tips back into an arch.'
    ],
    commonMistakes: ['Swinging using momentum from the previous rep.', 'Raising the legs with the hip flexors while the pelvis never moves.']
  },
  'Cable Crunch': {
    targetMuscles: { primary: ['Rectus abdominis'], secondary: ['Obliques'] },
    setup: ['Rope on a high pulley; kneel facing away from or toward the stack with the rope beside the head.'],
    positioning: ['Hips fixed at a constant angle — they are a hinge you do not use.', 'Hands held against the head/neck, elbows pointed down.'],
    execution: ['Crunch by flexing the spine: pull the ribcage toward the pelvis, rounding the back.', 'Squeeze at maximum flexion, then return under control until the abs are stretched.', 'The vector is spinal flexion, not hip flexion — if the hips are moving, the abs are not doing the work.'],
    commonMistakes: ['Bowing at the hips instead of flexing the spine.', 'Pulling with the arms.']
  },
  'Russian Twist': {
    targetMuscles: { primary: ['Obliques'], secondary: ['Rectus abdominis', 'Hip flexors'] },
    setup: ['Sit with knees bent, torso leaned back roughly 45°; hold a plate or dumbbell at chest height.'],
    positioning: ['Spine long and neutral, chest up; do not slump.', 'Feet on the floor for stability, or elevated to raise difficulty.'],
    execution: ['Rotate the ribcage relative to the pelvis — the twist comes from the torso, not the arms.', 'Rotate under control to each side; the hips stay relatively square.'],
    commonMistakes: ['Waving the weight side to side while the torso stays still.', 'Rushing reps and losing spinal position.']
  },
  'Ab Wheel Rollout': {
    targetMuscles: { primary: ['Rectus abdominis', 'Transverse abdominis'], secondary: ['Latissimus dorsi', 'Hip flexors', 'Anterior deltoid'] },
    setup: ['Kneel with the wheel under the shoulders; knees on a pad.'],
    positioning: ['Start in a strong posterior pelvic tilt with the ribcage pulled down.', 'Arms straight, shoulders engaged.'],
    execution: [
      'Roll the wheel forward, resisting extension at the lumbar spine; the hips extend as the torso lowers.',
      'Go only as far as you can hold the pelvic tilt — that end range is the honest limit.',
      'Pull the wheel back by contracting the abs and hauling the hips back under you.'
    ],
    commonMistakes: ['Letting the low back arch at full extension.', 'Rolling out from the hips instead of maintaining the plank shape.']
  },

  // --- Cardio --------------------------------------------------------------
  'Treadmill Run': {
    targetMuscles: { primary: ['Quadriceps', 'Hamstrings', 'Gastrocnemius', 'Cardiovascular system'], secondary: ['Gluteus maximus', 'Core'] },
    setup: ['1-2% incline better mimics outdoor running than 0%.', 'Steady state: conversational pace. Intervals: hard effort with matched or longer recoveries.'],
    positioning: ['Tall posture, gaze forward — not down at the console.', 'Relaxed shoulders, elbows at roughly 90°, arms swinging front-to-back rather than across the body.'],
    execution: ['Aim to land under your hips (mid-foot) rather than reaching out with the heel.', 'Cadence around 170-180 steps/min shortens overstriding.', 'Do not hold the handrails while running.'],
    commonMistakes: ['Overstriding and heel-braking.', 'Leaning on the rails, which unloads the legs and inflates the reported effort.']
  },
  'Rowing Machine': {
    targetMuscles: { primary: ['Quadriceps', 'Gluteus maximus', 'Latissimus dorsi', 'Cardiovascular system'], secondary: ['Hamstrings', 'Biceps brachii', 'Erector spinae', 'Core'] },
    setup: ['Foot straps across the ball of the foot; damper around 3-5 for most training.'],
    positioning: ['Catch position: shins vertical, torso hinged slightly forward, arms straight.', 'Neutral spine throughout; no rounding at the catch or collapsing at the finish.'],
    execution: [
      'Drive sequence is legs → hips (torso) → arms. Recovery reverses it: arms → hips → legs.',
      'Handle travels in a straight horizontal line to just below the sternum.',
      'Roughly 60% of the power comes from the legs — it is not an arm exercise.'
    ],
    commonMistakes: ['Pulling with the arms before the legs have driven.', 'Bending the knees before the handle has cleared them on the recovery.', 'Leaning far back at the finish.']
  },
  'Jump Rope': {
    targetMuscles: { primary: ['Gastrocnemius', 'Soleus', 'Cardiovascular system'], secondary: ['Quadriceps', 'Forearms', 'Core'] },
    setup: ['Rope length: standing on the middle, the handles should reach roughly armpit height.'],
    positioning: ['Tall posture, elbows tucked near the ribs, core lightly braced.', 'Gaze forward, weight over the balls of the feet.'],
    execution: ['Turn the rope with the wrists, not the arms or shoulders.', 'Jump only 2-3 cm — just enough to clear the rope — and land softly through the balls of the feet.', 'Knees stay soft to absorb each landing.'],
    commonMistakes: ['Jumping far too high and burning out early.', 'Swinging from the shoulders.', 'Landing flat-footed or stiff-kneed.']
  },
  'Assault Bike': {
    targetMuscles: { primary: ['Quadriceps', 'Cardiovascular system'], secondary: ['Gluteus maximus', 'Latissimus dorsi', 'Anterior deltoid', 'Core'] },
    setup: ['Seat height so the knee keeps a slight bend at the bottom of the pedal stroke.', 'Seat fore/aft so you can reach the handles without over-reaching.'],
    positioning: ['Upright torso, core braced; avoid rounding over the handles.', 'Hips stay planted — no bouncing in the saddle.'],
    execution: ['Push and pull the handles in opposition to the legs, so arms and legs share the work.', 'Air resistance scales with effort: output is governed almost entirely by how hard you drive, so pace intervals honestly.'],
    commonMistakes: ['Only using the legs and coasting with the arms.', 'Going all-out in the first 15 seconds of a long interval.']
  },

  // --- Full body -----------------------------------------------------------
  'Kettlebell Swing': {
    targetMuscles: { primary: ['Gluteus maximus', 'Hamstrings'], secondary: ['Erector spinae', 'Core', 'Latissimus dorsi', 'Anterior deltoid'] },
    setup: ['Kettlebell about a foot in front of you; hip-width stance, toes slightly out.', 'Hike the bell back between the legs to start — do not lift it from the floor into rep one.'],
    positioning: ['Hip hinge, not a squat: shins near vertical, chest tall, neutral spine.', 'Shoulders packed down; lats keep the bell close on the backswing.'],
    execution: [
      'The bell travels a pendulum arc from high between the thighs to chest height.',
      'Power comes from a violent hip snap — the arms are ropes and do not lift the bell.',
      'Snap the glutes and abs at the top so the body forms a standing plank, then let the bell fall and load the hinge again.'
    ],
    commonMistakes: ['Squatting the bell up and down.', 'Lifting with the shoulders.', 'Letting the bell swing below the knee line on the backswing (it should stay above).']
  },
  'Clean and Press': {
    targetMuscles: { primary: ['Gluteus maximus', 'Quadriceps', 'Anterior deltoid', 'Trapezius'], secondary: ['Hamstrings', 'Triceps brachii', 'Erector spinae', 'Core'] },
    setup: ['Bar over mid-foot, hip-width stance, shoulder-width hook or standard grip.', 'Practice the clean and the press separately before combining them.'],
    positioning: ['Start in a deadlift-like position: neutral spine, shoulders slightly ahead of the bar, lats tight.', 'Ribcage stacked over the pelvis at the front-rack catch.'],
    execution: [
      'First pull: bar rises vertically off the floor with the torso angle unchanged.',
      'Second pull: as the bar passes mid-thigh, extend the hips explosively; the bar stays close to the body.',
      'Turn the elbows over fast to catch in the front rack, then brace and press vertically overhead — head moves back and then through under the bar.'
    ],
    commonMistakes: ['Pulling with the arms instead of hip extension.', 'Letting the bar swing out and away from the body.', 'Catching with dropped elbows.']
  },
  Thruster: {
    targetMuscles: { primary: ['Quadriceps', 'Gluteus maximus', 'Anterior deltoid'], secondary: ['Triceps brachii', 'Upper trapezius', 'Core'] },
    setup: ['Barbell or dumbbells in a front-rack position, elbows high.', 'Squat stance, feet shoulder-to-hip width.'],
    positioning: ['Upright torso, braced core, ribcage stacked.', 'Elbows stay high through the squat portion.'],
    execution: [
      'Squat to at least parallel keeping the front rack intact.',
      'Drive up out of the hole and let that momentum flow directly into the overhead press — one continuous movement, no pause.',
      'Finish with the bar locked overhead, biceps by the ears, hips and knees extended.'
    ],
    commonMistakes: ['Pausing at the top of the squat and losing the drive.', 'Elbows dropping so the bar rolls forward.', 'Pressing with an arched lower back instead of a braced trunk.']
  },
  Burpee: {
    targetMuscles: { primary: ['Cardiovascular system', 'Quadriceps', 'Pectoralis major'], secondary: ['Gluteus maximus', 'Triceps brachii', 'Core', 'Anterior deltoid'] },
    setup: ['Clear floor space roughly your body length.'],
    positioning: ['Rigid plank at the bottom — hips do not sag.', 'Land jumps with soft knees, feet under the hips.'],
    execution: [
      'Hinge and place the hands down, shoot the feet back to a plank, chest to floor.',
      'Press up, jump the feet back under the hips, then extend into a vertical jump.',
      'Move as one linked sequence and pace it — burpees punish an unsustainable early pace.'
    ],
    commonMistakes: ['Sagging hips on the way down.', 'Skipping the full chest-to-floor or the jump at the top.', 'Sprinting the first ten and stalling out.']
  }
};

// ---------------------------------------------------------------------------
// Generic composition for exercises without an authored guide
// ---------------------------------------------------------------------------

const MUSCLE_GROUP_TARGETS: Record<MuscleGroup, { primary: string[]; secondary: string[] }> = {
  chest: { primary: ['Pectoralis major'], secondary: ['Anterior deltoid', 'Triceps brachii'] },
  back: { primary: ['Latissimus dorsi', 'Rhomboids'], secondary: ['Biceps brachii', 'Middle trapezius'] },
  shoulders: { primary: ['Deltoids'], secondary: ['Trapezius', 'Rotator cuff'] },
  biceps: { primary: ['Biceps brachii'], secondary: ['Brachialis', 'Forearm flexors'] },
  triceps: { primary: ['Triceps brachii'], secondary: ['Anconeus'] },
  legs: { primary: ['Quadriceps', 'Hamstrings'], secondary: ['Gluteus maximus', 'Calves'] },
  glutes: { primary: ['Gluteus maximus'], secondary: ['Hamstrings', 'Gluteus medius'] },
  core: { primary: ['Rectus abdominis', 'Transverse abdominis'], secondary: ['Obliques', 'Erector spinae'] },
  cardio: { primary: ['Cardiovascular system'], secondary: ['Lower body musculature'] },
  full_body: { primary: ['Multiple major muscle groups'], secondary: ['Core', 'Cardiovascular system'] }
};

const EQUIPMENT_SETUP: Record<EquipmentType, string[]> = {
  barbell: ['Load the bar evenly and use collars.', 'Set rack or safety pins to the height the movement starts from.'],
  dumbbell: ['Pick a weight you can control through the full range on both sides.', 'Set the bench angle before you pick the dumbbells up.'],
  machine: ['Align the machine pivot point with the joint that is meant to move.', 'Adjust seat and pad heights so the handles start at the intended joint angle.'],
  cable: ['Set the pulley height to match the intended line of pull.', 'Step into position so the cable is already under tension at the start.'],
  bodyweight: ['Check that hand/foot placement is stable before loading the position.'],
  kettlebell: ['Grip the handle in the crease of the palm to spare the wrist.', 'Clear space around you — kettlebells travel in arcs.'],
  band: ['Anchor the band securely and check for wear before loading it.', 'Position yourself so there is light tension at the start of the range.'],
  other: ['Check the equipment is stable and adjusted for your body before starting.']
};

const PATTERN_EXECUTION: Record<MovementPattern, string[]> = {
  push: [
    'Push directly away from the torso along the line the equipment dictates.',
    'Keep the wrists stacked over the elbows so force travels straight through the joint.',
    'Control the eccentric back to a full stretch rather than dropping into it.'
  ],
  pull: [
    'Lead with the elbow and pull it past the torso; the hand only follows.',
    'Finish by retracting the shoulder blade, then let it protract fully on the return.',
    'Avoid using torso momentum — the working muscle should move the load.'
  ],
  legs: [
    'Track the knees over the middle of the foot; do not let them cave inward.',
    'Keep force through the whole foot, heel included.',
    'Brace the trunk and hold a neutral spine through the deepest part of the range.'
  ],
  core: [
    'Move the ribcage and pelvis relative to each other — that is what loads the abs.',
    'Avoid substituting hip flexion for spinal flexion.',
    'Breathe continuously; do not hold your breath through the set.'
  ],
  other: [
    'Establish a repeatable rhythm before increasing intensity.',
    'Keep the torso braced and the spine neutral throughout.',
    'Full, controlled range of motion beats speed.'
  ]
};

/**
 * Derive a usable guide for an exercise with no authored entry (e.g. a
 * user-added movement) from its muscle group and equipment type.
 */
export function composeGenericGuide(exercise: {
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  category?: string | null;
}): FormGuide {
  const pattern = patternForMuscleGroup(exercise.muscleGroup);

  return {
    targetMuscles: MUSCLE_GROUP_TARGETS[exercise.muscleGroup],
    setup: EQUIPMENT_SETUP[exercise.equipment],
    positioning: [
      'Brace the core and set a neutral spine before the first rep.',
      'Establish the joint angles you intend to keep, then hold them for the whole set.',
      exercise.category === 'isolation'
        ? 'Only the target joint should move — everything else stays still.'
        : 'Keep the whole body tight; a compound lift is only as strong as its base.'
    ],
    execution: PATTERN_EXECUTION[pattern],
    commonMistakes: [
      'Adding body English to move more weight than you control.',
      'Cutting the range of motion short as fatigue accumulates.'
    ],
    isGeneric: true
  };
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

const GUIDES_BY_NORMALIZED_NAME = new Map<string, AuthoredGuide>(
  Object.entries(AUTHORED_GUIDES).map(([name, guide]) => [normalizeName(name), guide])
);

/** True when we have hand-authored coaching content for this exercise name. */
export function hasAuthoredGuide(name: string): boolean {
  return GUIDES_BY_NORMALIZED_NAME.has(normalizeName(name));
}

/**
 * Resolve form guidance for an exercise: the authored guide when one exists,
 * otherwise a guide composed from its muscle group and equipment.
 */
export function getFormGuide(exercise: {
  name: string;
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  category?: string | null;
}): FormGuide {
  const authored = GUIDES_BY_NORMALIZED_NAME.get(normalizeName(exercise.name));
  if (authored) {
    return { ...authored, isGeneric: false };
  }
  return composeGenericGuide(exercise);
}

/** Count of hand-authored entries — used by tests to guard against regressions. */
export const AUTHORED_GUIDE_COUNT = GUIDES_BY_NORMALIZED_NAME.size;
