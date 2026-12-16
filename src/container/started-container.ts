import { AbstractStartedContainer, StartedTestContainer } from 'testcontainers';
import initAdminClient, { AdminClientOptions } from './admin.js';
import { AdminUser } from '../configuration/environment.js';

const HTTP_PORT = 8080;

export class StartedKeycloakContainer extends AbstractStartedContainer {

	private adminUser: AdminUser;

	private hostnamePath: string;

	constructor(startedTestContainer: StartedTestContainer, adminUser: AdminUser, hostnamePath = '/') {
		super(startedTestContainer);
		this.adminUser = adminUser;
		this.hostnamePath = hostnamePath;
	}

	public async getAdminClient(options?: AdminClientOptions) {
		if (!options) {
			const path = this.hostnamePath === '/' ? '' : this.hostnamePath;
			const defaultOptions = { baseUrl: `http://${this.getHost()}:${this.getMappedPort(HTTP_PORT)}${path}` };
			return await initAdminClient(defaultOptions, this.adminUser);
		}
		return await initAdminClient(options, this.adminUser);
	}
}
