import { computed } from 'vue';
import { useStore } from 'vuex';
import { useReCaptcha } from 'vue-recaptcha-v3';
import { IReCaptchaComposition } from 'vue-recaptcha-v3';

export function handleReCaptcha() {
  const store = useStore();
  const usedRecaptcha = computed(() => store.state.settings?.usedRecaptcha);

  if (usedRecaptcha.value) {
    const { executeRecaptcha } = useReCaptcha() as IReCaptchaComposition;
    return executeRecaptcha;
  }
  
  return null;
}
