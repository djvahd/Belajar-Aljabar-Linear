import Step from './Step.astro';
import NumberExercise from './NumberExercise.astro';
import MatrixExercise from './MatrixExercise.astro';
import ChoiceExercise from './ChoiceExercise.astro';
import RowOpExercise from './RowOpExercise.astro';
import VectorPlayground from './VectorPlayground.astro';
import TransformExercise from './TransformExercise.astro';
import EigenExercise from './EigenExercise.astro';
import SalahUmum from './SalahUmum.astro';
import Ringkasan from './Ringkasan.astro';

/** Komponen yang bisa dipakai langsung di file MDX pelajaran tanpa import. */
export const lessonComponents = {
  Step,
  NumberExercise,
  MatrixExercise,
  ChoiceExercise,
  RowOpExercise,
  VectorPlayground,
  TransformExercise,
  EigenExercise,
  SalahUmum,
  Ringkasan,
};
