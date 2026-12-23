import * as THREE from 'three';
import {
  buildAvianSpecimen,
  buildFishSpecimen,
  buildFrogSpecimen,
  buildReptileSpecimen,
} from './builders/animalBuilders';
import { buildBodyParts3DSpecimen } from './builders/bodyParts3dBuilder';
import { ImportedSpecimenPackage } from './builders/glbImporter';
import { BuiltSpecimen } from './builders/types';
import { buildVetAtlasSpecimen } from './builders/vetAtlasBuilder';
import { SpecimenId } from '../types/anatomy';

export function buildSpecimenById(
  specimenId: SpecimenId,
  clippingPlanes: THREE.Plane[],
  importedMap: Record<string, ImportedSpecimenPackage>
): BuiltSpecimen {
  switch (specimenId) {
    case 'human_atlas':
      return buildBodyParts3DSpecimen(clippingPlanes, 'adult');
    case 'human_juvenile':
      return buildBodyParts3DSpecimen(clippingPlanes, 'juvenile');
    case 'vet_dog':
      return buildVetAtlasSpecimen('dog', clippingPlanes);
    case 'vet_cat':
      return buildVetAtlasSpecimen('cat', clippingPlanes);
    case 'vet_cow':
      return buildVetAtlasSpecimen('cow', clippingPlanes);
    case 'vet_horse':
      return buildVetAtlasSpecimen('horse', clippingPlanes);
    case 'avian':
      return buildAvianSpecimen(clippingPlanes);
    case 'amphibian_frog':
      return buildFrogSpecimen(clippingPlanes);
    case 'reptile_lizard':
      return buildReptileSpecimen(clippingPlanes);
    case 'teleost_fish':
      return buildFishSpecimen(clippingPlanes);
    default: {
      const imp = importedMap[specimenId];
      if (imp) {
        return imp.build(clippingPlanes);
      }
      return buildBodyParts3DSpecimen(clippingPlanes, 'adult');
    }
  }
}
