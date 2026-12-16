import { describe, expect, it } from 'vitest';
import axios from 'axios';
import { createHmac } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import KeycloakContainer, { StartedKeycloakContainer } from '../../src/index.js';

describe('Container', { concurrent: false }, () => {

	const managementPort = 9000;

	it('should start new custom keycloak container', async () => {
		const startedContainer = await initCustomKeycloakContainer().start();

		await verifyHealthEndpointAvailability(startedContainer, managementPort);
		await verifyMetricsEndpointAvailability(startedContainer, managementPort);
		await startedContainer.stop({ timeout: 10000 });
	});

	it('should init new keycloak container with latest version', () => {
		const container = new KeycloakContainer();
		expect(container.getImageName()).toMatchObject({
			'image': 'keycloak/keycloak',
			'registry': 'quay.io',
			'string': 'quay.io/keycloak/keycloak:latest',
			'tag': 'latest'
		});
	});

	it('should init new custom keycloak container with different tag', () => {
		const container = new KeycloakContainer({ tag: '25' });

		expect(container.getImageName()).toMatchObject({
			'image': 'keycloak/keycloak',
			'registry': 'quay.io',
			'string': 'quay.io/keycloak/keycloak:25',
			'tag': '25'
		});
	});

	it('should init new custom keycloak container based on a different registry', () => {
		const container = new KeycloakContainer({
			registry: 'intern.org/keycloak/keycloak',
			tag: 'custom'
		});
		expect(container.getImageName()).toMatchObject({
			'image': 'keycloak/keycloak',
			'registry': 'intern.org',
			'string': 'intern.org/keycloak/keycloak:custom',
			'tag': 'custom'
		});
	});

	it('should be able to use admin client', async () => {
		const startedContainer = await initCustomKeycloakContainer().start();

		const client = await startedContainer.getAdminClient();
		expect(client.realmName).toBe('master');
		await startedContainer.stop({ timeout: 10000 });
	});

	it('should be able to use admin client with different admin user', async () => {
		const startedContainer = await initCustomKeycloakContainer().withAdminUser({
			username: 'test',
			password: 'test'
		}).start();

		const client = await startedContainer.getAdminClient();
		expect(client.realmName).toBe('master');
		await startedContainer.stop({ timeout: 10000 });
	});

	it('should be able to use admin client with custom base url', async () => {
		const startedContainer = await initCustomKeycloakContainer().start();
		const baseUrl = `http://127.0.0.1:${startedContainer.getMappedPort(8080)}`;

		const client = await startedContainer.getAdminClient({ baseUrl });
		expect(client.baseUrl).toBe(baseUrl);
		expect(client.accessToken).toBeDefined();
		await startedContainer.stop({ timeout: 10000 });
	});

	it('should be able to use admin client with totp', async () => {
		const startedContainer = await new KeycloakContainer()
			.withRealmImport(fileURLToPath(new URL('./fixtures/totp-realm', import.meta.url)))
			.start();

		await expect(startedContainer.getAdminClient({
			realmName: 'totp'
		})).rejects.toThrow();

		const client = await startedContainer.getAdminClient({
			realmName: 'totp',
			totp: generateTotp('keycloak-testcontainer-otp')
		});
		expect(client.accessToken).toBeDefined();
		await startedContainer.stop({ timeout: 10000 });
	});

	it('should be able to run with different management port', async () => {
		const nonDefaultManagementPort = 9001;
		const startedContainer = await initCustomKeycloakContainer()
			.withManagementPort(9001)
			.start();

		await verifyMetricsEndpointAvailability(
			startedContainer,
			nonDefaultManagementPort
		);
	});

	it('should be able to run with different management path', async () => {
		const nonDefaultManagementPath = '/admin';
		const startedContainer = await initCustomKeycloakContainer()
			.withManagementPath(nonDefaultManagementPath)
			.start();

		await verifyMetricsEndpointAvailability(
			startedContainer,
			managementPort,
			nonDefaultManagementPath
		);
	});

	it('should be able to run with different hostname path', async () => {
		const nonDefaultHostnamePath = '/auth';
		const startedContainer = await initCustomKeycloakContainer()
			.withHostnamePath(nonDefaultHostnamePath)
			.start();

			const response = await axios.get(`http://localhost:${startedContainer.getMappedPort(8080)}/auth`, {
				timeout: 10000
			});
			expect(response.status).toBe(200);
	});

	it('should inherit management path from hostname path', async () => {
		const startedContainer = await initCustomKeycloakContainer()
			.withHostnamePath('/auth')
			.start();

		await verifyMetricsEndpointAvailability(startedContainer, managementPort, '/auth');
		await startedContainer.stop({ timeout: 10000 });
	});

	it('should be able to override inherited management path', async () => {
		const startedContainer = await initCustomKeycloakContainer()
			.withHostnamePath('/auth')
			.withManagementPath('/')
			.start();

		await verifyMetricsEndpointAvailability(startedContainer, managementPort);
		await startedContainer.stop({ timeout: 10000 });
	});

	it('should be able to use admin client with different hostname path', async () => {
		const startedContainer = await initCustomKeycloakContainer()
			.withHostnamePath('/auth')
			.start();

		const client = await startedContainer.getAdminClient();
		expect(client.accessToken).toBeDefined();
		await startedContainer.stop({ timeout: 10000 });
	});

	it('should be able to run with theme cache disabled', async () => {
		const startedContainer = await initCustomKeycloakContainer()
			.withThemeCacheDisabled()
			.start();

		const response = await axios.get(`http://localhost:${startedContainer.getMappedPort(8080)}/realms/master`, {
			timeout: 10000
		});
		expect(response.status).toBe(200);
		await startedContainer.stop({ timeout: 10000 });
	});

	const initCustomKeycloakContainer = (): KeycloakContainer => {
		return new KeycloakContainer()
			.withHealth()
			.withFeatures([
				'recovery-codes',
				'token-exchange'
			])
			.withDisabledFeatures([
				'impersonation'
			])
			.withMetrics();
	};

	// RFC 6238 TOTP with Keycloak's defaults: HmacSHA1, 6 digits, 30 second period
	const generateTotp = (secret: string): string => {
		const counter = Buffer.alloc(8);
		counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 1000 / 30)));
		const hmac = createHmac('sha1', Buffer.from(secret, 'utf8')).update(counter).digest();
		const offset = hmac[hmac.length - 1] & 0xf;
		const code = (hmac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
		return code.toString().padStart(6, '0');
	};

	const verifyHealthEndpointAvailability = async (container: StartedKeycloakContainer, port: number) => {
		const healthResponse = await axios.get(`http://localhost:${container.getMappedPort(port)}/health`, {
			timeout: 10000
		});
		expect(healthResponse.status).toBe(200);
	};

	const verifyMetricsEndpointAvailability = async (container: StartedKeycloakContainer, port: number, path = '/') => {
		const managementPath = path === '/' ? '/metrics' : `${path}/metrics`;
		const metricsResponse = await axios.get(`http://localhost:${container.getMappedPort(port)}${managementPath}`, {
			timeout: 10000
		});
		expect(metricsResponse.status).toBe(200);
	};
});
