import { CosmosClient } from '@azure/cosmos'
import { DefaultAzureCredential } from '@azure/identity'

let client: CosmosClient | undefined

/** Singleton Cosmos container for key sets. Provisioning is a deployment prerequisite. */
export const setContainer = () => {
   const
      endpoint = process.env.COSMOS_ENDPOINT,
      key = process.env.COSMOS_KEY,
      database = process.env.COSMOS_DATABASE ?? 'jwks',
      containerId = process.env.COSMOS_CONTAINER ?? 'sets'
   if (!endpoint) throw new Error('COSMOS_ENDPOINT not configured')
   client ??= key
      ? new CosmosClient({ endpoint, key })
      : new CosmosClient({ endpoint, aadCredentials: new DefaultAzureCredential() })
   return client.database(database).container(containerId)
}
