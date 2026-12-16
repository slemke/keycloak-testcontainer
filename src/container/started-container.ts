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

	public async getAdminClient(options: AdminClientOptions = {}) {
		const baseUrl = options.baseUrl ?? this.getDefaultBaseUrl();
		return await initAdminClient({
			...options,
			baseUrl
		}, this.adminUser);
	}

	private getDefaultBaseUrl(): string {
		const path = this.hostnamePath === '/' ? '' : this.hostnamePath;
		return `http://${this.getHost()}:${this.getMappedPort(HTTP_PORT)}${path}`;
	}
}
