import {defineCliConfig} from 'sanity/cli'
export default defineCliConfig({
  project: {basePath: '/studio'},
  api: {projectId: 'b6pvf5uh', dataset: 'production'},
  studioHost: process.env.SANITY_HOSTED_DEPLOY ? 'rir-portfolio-admin' : undefined,
  deployment: process.env.SANITY_HOSTED_DEPLOY ? undefined : {appId: 'm48bqh33rn0i4rk4uqtfysdj'}
})
