import type { Chapter, CaseScenario } from '../scenariosData';
import type { GeneralMCQ } from '../generalMCQs';
import type { Flashcard } from '../flashcardData';
import type { FormulaDetail } from './setBFormulaDetails';

export interface SubjectDataset {
  chapters: Chapter[];
  caseScenarios: CaseScenario[];
  generalMCQs: GeneralMCQ[];
  flashcards: Flashcard[];
  formulaDetails: Record<string, FormulaDetail>;
}

const subjectCache: Partial<Record<'setA' | 'setB', SubjectDataset>> = {};
const inflightLoads: Partial<Record<'setA' | 'setB', Promise<SubjectDataset>>> = {};
const CHUNK_RELOAD_GUARD_KEY = 'practace_chunk_reload_ts_v1';

function isDynamicImportChunkError(err: unknown): boolean {
  const msg = String((err as Error)?.message || err || '').toLowerCase();
  return (
    msg.includes('failed to fetch dynamically imported module') ||
    msg.includes('importing a module script failed') ||
    msg.includes('error loading dynamically imported module') ||
    msg.includes('unable to preload css') ||
    msg.includes('chunkloaderror')
  );
}

async function fetchSubjectModules(subject: 'setA' | 'setB'): Promise<SubjectDataset> {
  if (subject === 'setA') {
    const [chapMod, casesMod, mcqsMod, flashMod, limitsMod] = await Promise.all([
      import('../setA/setAChapters'),
      import('../setA/setACases'),
      import('../setA/setAMcqs'),
      import('../setA/setAFlashcards'),
      import('../setA/setALegalLimits'),
    ]);
    return {
      chapters: chapMod.setAChapters,
      caseScenarios: casesMod.setACases,
      generalMCQs: mcqsMod.setAMCQs,
      flashcards: flashMod.setAFlashcards,
      formulaDetails: limitsMod.SET_A_LEGAL_LIMITS,
    };
  }

  const [scenMod, mcqsMod, flashMod, formulaMod] = await Promise.all([
    import('../scenariosData'),
    import('../generalMCQs'),
    import('../flashcardData'),
    import('./setBFormulaDetails'),
  ]);
  return {
    chapters: scenMod.chapters,
    caseScenarios: scenMod.caseScenarios,
    generalMCQs: mcqsMod.generalMCQs,
    flashcards: flashMod.flashcards,
    formulaDetails: formulaMod.SET_B_FORMULA_DETAILS,
  };
}

export async function loadSubjectDataset(subject: 'setA' | 'setB'): Promise<SubjectDataset> {
  const cached = subjectCache[subject];
  if (cached) {
    return cached;
  }
  const existingPromise = inflightLoads[subject];
  if (existingPromise) {
    return existingPromise;
  }

  const loadPromise = (async () => {
    try {
      const dataset = await fetchSubjectModules(subject);
      subjectCache[subject] = dataset;
      return dataset;
    } catch (firstErr) {
      // Retry once after brief backoff for transient network blips
      await new Promise((resolve) => setTimeout(resolve, 350));
      try {
        const dataset = await fetchSubjectModules(subject);
        subjectCache[subject] = dataset;
        return dataset;
      } catch (secondErr) {
        // Recover automatically once if a fresh deployment invalidated cached Vite chunk hashes
        if (typeof window !== 'undefined' && isDynamicImportChunkError(secondErr)) {
          try {
            const lastReload = Number(window.sessionStorage.getItem(CHUNK_RELOAD_GUARD_KEY) || '0');
            if (!lastReload || Date.now() - lastReload > 30_000) {
              window.sessionStorage.setItem(CHUNK_RELOAD_GUARD_KEY, String(Date.now()));
              window.location.reload();
            }
          } catch {
            // ignore storage errors
          }
        }
        throw secondErr ?? firstErr;
      }
    } finally {
      delete inflightLoads[subject];
    }
  })();

  inflightLoads[subject] = loadPromise;
  return loadPromise;
}
