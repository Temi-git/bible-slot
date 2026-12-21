/**
 * Environment variable validation helper
 * Run this to check if your .env.local is configured correctly
 */

export function checkEnvVariables() {
  const checks = {
    supabaseUrl: {
      value: process.env.NEXT_PUBLIC_SUPABASE_URL,
      expected: 'Should be like: https://xxxxx.supabase.co',
      valid: false,
    },
    supabaseAnonKey: {
      value: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      expected: 'Should start with: eyJ (JWT token, ~200+ chars)',
      valid: false,
    },
    supabaseServiceKey: {
      value: process.env.SUPABASE_SERVICE_ROLE_KEY,
      expected: 'Should start with: eyJ (JWT token, ~200+ chars)',
      valid: false,
    },
  };

  // Check URL
  if (checks.supabaseUrl.value?.includes('.supabase.co') && 
      checks.supabaseUrl.value.startsWith('https://')) {
    checks.supabaseUrl.valid = true;
  }

  // Check anon key (should be a JWT starting with eyJ)
  if (checks.supabaseAnonKey.value?.startsWith('eyJ') && 
      checks.supabaseAnonKey.value.length > 100) {
    checks.supabaseAnonKey.valid = true;
  }

  // Check service role key (should be a JWT starting with eyJ)
  if (checks.supabaseServiceKey.value?.startsWith('eyJ') && 
      checks.supabaseServiceKey.value.length > 100) {
    checks.supabaseServiceKey.valid = true;
  }

  return checks;
}

export function logEnvCheck() {
  console.log('\n=== ENVIRONMENT VARIABLE CHECK ===');
  
  const checks = checkEnvVariables();
  
  Object.entries(checks).forEach(([key, check]) => {
    const status = check.valid ? '✅' : '❌';
    const preview = check.value 
      ? `${check.value.substring(0, 30)}...`
      : 'NOT SET';
    
    console.log(`${status} ${key}:`);
    console.log(`   Value: ${preview}`);
    console.log(`   Expected: ${check.expected}`);
  });
  
  console.log('==================================\n');
  
  const allValid = Object.values(checks).every(c => c.valid);
  return allValid;
}
