import {defineCliConfig} from 'sanity/cli'

const hosted=process.env.SANITY_HOSTED_DEPLOY === '1'
export default defineCliConfig({
  project: {basePath: hosted ? '/' : '/studio'},
  api: {projectId: 'b6pvf5uh', dataset: 'production'},
  ...(hosted ? {studioHost:'rir-portfolio-admin',deployment:{appId:'xpum4rwfqhxa0vup0k09yupm'}} : {})
})
