import { useEffect } from 'react';
import { initAwsaAnimations } from './utils/awsaAnimations';

export function useAwsaAnimations() {
  useEffect(() => {
    const cleanup = initAwsaAnimations();
    return cleanup;
  }, []);
}

