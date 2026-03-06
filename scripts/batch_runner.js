/**
 * Clara Answers - Batch Runner
 * 
 * Triggers n8n webhooks for all transcript files in /data/
 * This is a thin orchestrator — all logic lives inside n8n.
 * 
 * Usage:
 *   node scripts/batch_runner.js
 *   node scripts/batch_runner.js --pipeline-a   (demo only)
 *   node scripts/batch_runner.js --pipeline-b   (onboarding only)
 */

const fs = require('fs');
const path = require('path');

const N8N_BASE_URL = process.env.N8N_URL || 'http://localhost:5678';
const PIPELINE_A_WEBHOOK = `${N8N_BASE_URL}/webhook/pipeline-a`;
const PIPELINE_B_WEBHOOK = `${N8N_BASE_URL}/webhook/pipeline-b`;

const DATA_DIR = path.join(__dirname, '..', 'data');
const DEMO_DIR = path.join(DATA_DIR, 'demo');
const ONBOARDING_DIR = path.join(DATA_DIR, 'onboarding');

// Mapping: demo filename → onboarding filename → account_id
// Update this mapping when you add your real dataset
const ACCOUNT_MAP = {
    'bens_electrical': {
        demo_file: "ben's_electric_demo_transcript.txt",
        // NOTE: The onboarding data is currently an audio/video recording.
        // You need to transcribe it first using Whisper or paste a manual transcript.
        // Once transcribed, save as a .txt file and update the filename below.
        onboarding_file: 'bens_electrical_onboarding.txt',
        account_id: 'bens_electrical'
    },
    'apex_fire': {
        demo_file: 'MOCK_apex_fire_demo.txt',
        onboarding_file: 'MOCK_apex_fire_onboarding.txt',
        account_id: 'apex_fire'
    },
    'comfort_zone_hvac': {
        demo_file: 'MOCK_comfort_zone_hvac_demo.txt',
        onboarding_file: 'MOCK_comfort_zone_hvac_onboarding.txt',
        account_id: 'comfort_zone_hvac'
    },
    'guardian_alarm': {
        demo_file: 'MOCK_guardian_alarm_demo.txt',
        onboarding_file: 'MOCK_guardian_alarm_onboarding.txt',
        account_id: 'guardian_alarm'
    },
    'proflow_plumbing': {
        demo_file: 'MOCK_proflow_plumbing_demo.txt',
        onboarding_file: 'MOCK_proflow_plumbing_onboarding.txt',
        account_id: 'proflow_plumbing'
    }
};

async function triggerWebhook(url, body) {
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Webhook failed (${response.status}): ${text}`);
    }

    return response.json();
}

async function runPipelineA(account) {
    const transcriptPath = `/data/demo/${account.demo_file}`;

    // Verify file exists locally
    const localPath = path.join(DEMO_DIR, account.demo_file);
    if (!fs.existsSync(localPath)) {
        console.log(`  ⚠️  Skipping ${account.account_id}: demo file not found (${localPath})`);
        return null;
    }

    console.log(`  📄 Processing demo: ${account.demo_file}`);

    try {
        const result = await triggerWebhook(PIPELINE_A_WEBHOOK, {
            transcript_path: transcriptPath
        });
        console.log(`  ✅ v1 generated for ${account.account_id}`);
        return result;
    } catch (err) {
        console.error(`  ❌ Pipeline A failed for ${account.account_id}: ${err.message}`);
        return null;
    }
}

async function runPipelineB(account) {
    const transcriptPath = `/data/onboarding/${account.onboarding_file}`;

    const localPath = path.join(ONBOARDING_DIR, account.onboarding_file);
    if (!fs.existsSync(localPath)) {
        console.log(`  ⚠️  Skipping ${account.account_id}: onboarding file not found (${localPath})`);
        return null;
    }

    console.log(`  📄 Processing onboarding: ${account.onboarding_file}`);

    try {
        const result = await triggerWebhook(PIPELINE_B_WEBHOOK, {
            transcript_path: transcriptPath,
            account_id: account.account_id
        });
        console.log(`  ✅ v2 generated for ${account.account_id} (${result.total_changes || '?'} changes)`);
        return result;
    } catch (err) {
        console.error(`  ❌ Pipeline B failed for ${account.account_id}: ${err.message}`);
        return null;
    }
}

async function main() {
    const args = process.argv.slice(2);
    const runA = args.length === 0 || args.includes('--pipeline-a');
    const runB = args.length === 0 || args.includes('--pipeline-b');

    const accounts = Object.values(ACCOUNT_MAP);

    console.log('\n╔══════════════════════════════════════════════╗');
    console.log('║   Clara Answers - Batch Pipeline Runner      ║');
    console.log('╚══════════════════════════════════════════════╝\n');
    console.log(`📊 Accounts configured: ${accounts.length}`);
    console.log(`🔧 n8n URL: ${N8N_BASE_URL}`);
    console.log(`🔄 Pipeline A (demo→v1): ${runA ? 'YES' : 'SKIP'}`);
    console.log(`🔄 Pipeline B (onboarding→v2): ${runB ? 'YES' : 'SKIP'}\n`);

    // Verify n8n is running
    try {
        await fetch(`${N8N_BASE_URL}/healthz`);
        console.log('✅ n8n is running\n');
    } catch (e) {
        console.error('❌ Cannot connect to n8n. Is it running?');
        console.error(`   Start it with: docker compose up -d\n`);
        process.exit(1);
    }

    const results = { pipelineA: [], pipelineB: [] };

    // === PIPELINE A: Demo → v1 ===
    if (runA) {
        console.log('━━━ PIPELINE A: Demo Call → v1 Agent ━━━\n');
        for (const account of accounts) {
            const result = await runPipelineA(account);
            results.pipelineA.push({ account: account.account_id, result });
            // Add delay between calls to respect Gemini rate limits
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
        console.log('');
    }

    // === PIPELINE B: Onboarding → v2 ===
    if (runB) {
        console.log('━━━ PIPELINE B: Onboarding → v2 Agent ━━━\n');
        for (const account of accounts) {
            const result = await runPipelineB(account);
            results.pipelineB.push({ account: account.account_id, result });
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
        console.log('');
    }

    // === SUMMARY ===
    console.log('━━━ BATCH SUMMARY ━━━\n');

    const successA = results.pipelineA.filter(r => r.result !== null).length;
    const successB = results.pipelineB.filter(r => r.result !== null).length;

    console.log(`Pipeline A: ${successA}/${results.pipelineA.length} successful`);
    console.log(`Pipeline B: ${successB}/${results.pipelineB.length} successful`);
    console.log(`\nOutputs stored in: ./outputs/accounts/`);
    console.log('Done! 🎉\n');
}

main().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});
