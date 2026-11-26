import {defineCliConfig} from 'sanity/cli'
export default defineCliConfig({
  project: {basePath: '/studio'},
  api: {projectId: 'b6pvf5uh', dataset: 'production'},
  deployment: {appId: process.env.SANITY_DEPLOY_APP_ID || 'm48bqh33rn0i4rk4uqtfysdj'}
})
