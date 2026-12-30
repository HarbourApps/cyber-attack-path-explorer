/**
 * Module 02 — where the narration reaches each thing on screen.
 *
 * Some scenes are a reconstruction told out loud: the voice walks through the
 * account's route, or quotes the questions being asked in the staff channel.
 * On those, the picture should move with the voice rather than on a timer that
 * happens to run alongside it — the highlight lands on "then finance" as the
 * word is said, not two seconds before or four seconds after.
 *
 * ## Where these numbers come from
 *
 * Measured from the delivered recordings, not estimated from the script. Each
 * file was decoded to 16 kHz mono, split at every pause longer than ~170 ms, and
 * each resulting phrase was run through speech recognition to find out what is
 * said in it. The cue times are the onsets of those phrases, so a cue always
 * falls on a breath — never mid-word — and then lands as the phrase it belongs
 * to begins. They were checked against real playback in the browser.
 *
 * Two consequences worth knowing:
 *
 * 1. **They belong to these exact files.** Re-record a track and the cues have
 *    to be measured again. `durationSec` is recorded next to them so a mismatch
 *    is obvious: a test compares the last cue against it, and the module still
 *    works if they drift — it just stops being tight.
 * 2. **Nothing here is a decision.** Cues drive storytelling and reveals only.
 *    No cue selects, commits, inspects or completes anything on the learner's
 *    behalf; scenes that ask for something still wait for it.
 */

/**
 * The longest a cued scene waits between two cues when nothing is narrating it.
 *
 * Some gaps in a schedule exist only because somebody is talking through them —
 * the timeline sits complete for five seconds while the narrator draws the
 * conclusion. With narration off there is nothing in that gap, so it is capped:
 * the order and the rhythm survive, the dead air does not.
 */
export const SILENT_MAX_GAP_MS = 2000;

export interface SceneCues {
  /** The recording these times were measured from. */
  track: string;
  /** Its real duration in seconds, as decoded. */
  durationSec: number;
  /** When each revealed item appears, in seconds, ascending. */
  at: readonly number[];
  /** What the narrator is saying at each of those points. */
  phrases: readonly string[];
}

/**
 * Scene id → cues. Only scenes whose narration describes a visible sequence are
 * here; a scene with no entry keeps its own steady reveal.
 */
export const SCENE_CUES: Record<string, SceneCues> = {
  /*
   * The messages are described rather than quoted — "a colleague wondering why
   * a file will not open" — so each one arrives on a new spoken phrase, and the
   * status board turns as the last of them lands.
   */
  warnings: {
    track: 'staff-notice.mp3',
    durationSec: 19.8,
    at: [2.46, 4.98, 6.39, 8.36],
    phrases: [
      'an hour and a half after that sign-in',
      'the first reports',
      'nothing that looks like an attack',
      'a colleague wondering why a file will not open',
    ],
  },

  /*
   * Here the questions *are* quoted, in order: restart the computers, who do we
   * call, is Teams still safe. The last two are not, so they arrive in the pause
   * that follows, and "what was missing" appears as the narrator turns to it.
   */
  confusion: {
    track: 'no-plan.mp3',
    durationSec: 17.08,
    at: [3.42, 6.15, 7.67, 9.9, 10.35, 10.95],
    phrases: [
      'should everybody restart their computers',
      'who do we call',
      'is Teams still safe to use',
      '(not quoted — arrives in the pause that follows)',
      '(not quoted — arrives in the pause that follows)',
      'the problem is not the questions',
    ],
  },

  /*
   * The timeline assembles while the narrator says the investigation put every
   * step in order, and the conclusion under it waits for "10:31 was the end of
   * this attack, not the beginning".
   */
  timeline: {
    track: 'the-real-timeline.mp3',
    durationSec: 18.36,
    at: [3.14, 6.9, 7.7, 8.5, 9.3, 15],
    phrases: [
      'when the screens stopped working',
      'the investigation afterwards put every step in order',
      '(assembling, under that line)',
      '(assembling, under that line)',
      '(assembling, under that line)',
      '10:31 was the end of this attack, not the beginning',
    ],
  },

  /*
   * Days and weeks, against a voice listing what keeps coming: customers still
   * have to be told, questions still have to be answered, lost work still has to
   * be caught up. Each entry arrives on one of those phrases, and the closing
   * note on "an incident can continue creating cost and disruption".
   */
  consequences: {
    track: 'the-weeks-after.mp3',
    durationSec: 20.27,
    at: [2.58, 5.54, 7.98, 10.73, 12.27, 14.57],
    phrases: [
      'the consequences do not end when the systems come back',
      'customers still have to be told',
      'questions still have to be answered',
      'lost work',
      'still has to be caught up',
      'an incident can continue creating cost and disruption',
    ],
  },

  /*
   * The three beats of the second attempt: the password still works but is no
   * longer enough, the attacker changes approach, and a person is persuaded to
   * approve the access instead.
   */
  compromise: {
    track: 'blocked-then-adapted.mp3',
    durationSec: 13.17,
    at: [0.1, 5.36, 9.3, 11.1],
    phrases: [
      'the stolen password still works',
      'so the attacker changes approach',
      'persuade an employee to approve the access instead',
      'watch what happens next',
    ],
  },
};

/** The cue times for a scene, or an empty list where it has none. */
export function cuesFor(sceneId: string): readonly number[] {
  return SCENE_CUES[sceneId]?.at ?? [];
}

/**
 * How many cues have passed at a given point in the recording.
 *
 * Deliberately derived from the position rather than counted up as cues fire:
 * seeking, replaying and stepping back all land on the right number, and a
 * dropped frame cannot leave the picture one behind the voice.
 */
export function cueCountAt(cues: readonly number[], seconds: number): number {
  let count = 0;
  for (const cue of cues) {
    if (seconds + 1e-6 < cue) break;
    count += 1;
  }
  return count;
}
