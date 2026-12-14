// One-shot provisioning for local emulator / CI. Azure provisioning is done via IaC, not this.
import { CosmosClient } from '@azure/cosmos'

const
   endpoint = process.env.COSMOS_ENDPOINT ?? 'http://127.0.0.1:8081',
   key = process.env.COSMOS_KEY ?? 'C2y6yDjf5/R+ob0N8A7Cgv30VRDJIWEHLM+4QDU5DE2nQ9nDuVTqobD4b8mGGyPMbIZnqyMsEcaGQy67XIw/Jw==',
   client = new CosmosClient({ endpoint, key }),
   { database } = await client.databases.createIfNotExists({ id: process.env.COSMOS_DATABASE ?? 'jwks' })

await database.containers.createIfNotExists({ id: process.env.COSMOS_CONTAINER ?? 'sets', partitionKey: '/id' })
console.log('provisioned')
