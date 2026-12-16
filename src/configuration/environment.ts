import { Keycloak } from '../keycloak.js';

export interface AdminUser {
	username: string;
	password: string;
}

const defaultAdminUser = {
	username: Keycloak.ADMIN_USER,
	password: Keycloak.ADMIN_PASSWORD
};

export class EnvironmentBuilder {

	private adminUser: AdminUser = defaultAdminUser;

	private hostname: string | undefined;

	private managementPort: number = 9000;

	private managementPath: string | undefined;

	private hostnamePath = '/';

	public withHostname(hostname: string) {
		this.hostname = hostname;
	}

	public withAdminUser(adminUser: AdminUser) {
		this.adminUser = adminUser;
	}

	public getAdminUser(): AdminUser {
		return this.adminUser;
	}

	public withManagementPort(port: number) {
		this.managementPort = port;
	}

	public getManagementPort(): number {
		return this.managementPort;
	}

	public withManagementPath(managementPath: string) {
		this.managementPath = managementPath;
	}

	public withHostnamePath(path: string) {
		const trimmed = path.replace(/^\/+|\/+$/g, '');
		this.hostnamePath = `/${trimmed}`;
	}

	public getHostNamePath(): string {
		return this.hostnamePath;
	}

	public build(): { [key: string]: string } {
		const { username, password } = this.adminUser;
		return {
			KC_BOOTSTRAP_ADMIN_USERNAME: username,
			KC_BOOTSTRAP_ADMIN_PASSWORD: password,
			KC_HTTP_MANAGEMENT_PORT: this.managementPort.toString(),
			...(this.managementPath && { KC_HTTP_MANAGEMENT_RELATIVE_PATH: this.managementPath }),
			...(this.hostname && { KC_HOSTNAME: this.hostname }),
			KC_HTTP_RELATIVE_PATH: this.hostnamePath
		};
	}
}
