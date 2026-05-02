const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

async function clearCache() {
  try {
    const envPath = path.resolve(process.cwd(), '.env.local');
    const content = fs.readFileSync(envPath, 'utf8');
    const url = content.match(/NEXT_PUBLIC_SUPABASE_URL=["']?(.*?)["']?(\r|\n|$)/)[1].trim();
    const key = content.match(/SUPABASE_SERVICE_ROLE_KEY=["']?(.*?)["']?(\r|\n|$)/)[1].trim();
    
    const supabase = createClient(url, key);
    const { error, count } = await supabase
      .from('api_cache')
      .delete()
      .neq('cache_key', '---'); // Delete all

    if (error) {
      console.error('Error clearing cache:', error);
    } else {
      console.log('Cache successfully cleared!');
    }
  } catch (err) {
    console.error('Script failed:', err);
  }
}

clearCache();
