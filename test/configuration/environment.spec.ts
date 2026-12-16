import { describe, expect, it } from 'vitest';
import { EnvironmentBuilder } from '../../src/configuration/environment.js';

describe('Environment Builder', () => {

	const defaultEnvironmentConfiguration = {
		KC_BOOTSTRAP_ADMIN_USERNAME: 'admin',
		KC_BOOTSTRAP_ADMIN_PASSWORD: 'admin',
		KC_HTTP_MANAGEMENT_PORT: '9000',
		KC_HTTP_RELATIVE_PATH: '/'
	};

	it('should build default environment configuration', () => {
		const builder = new EnvironmentBuilder();
		expect(builder.build()).toStrictEqual(defaultEnvironmentConfiguration);
	});

	it('should build configuration with custom hostname', () => {
		const hostname = 'localhost';
		const builder = new EnvironmentBuilder();
		builder.withHostname(hostname);
		expect(builder.build()).toStrictEqual({
			...defaultEnvironmentConfiguration,
			KC_HOSTNAME: hostname
		});
	});

	it('should return default admin user', () => {
		const builder = new EnvironmentBuilder();
		expect(builder.getAdminUser()).toStrictEqual({
			username: 'admin',
			password: 'admin'
		});
	});

	it('should return custom admin user', () => {
		const builder = new EnvironmentBuilder();
		builder.withAdminUser({
			username: 'customAdmin',
			password: 'customPassword'
		});
		expect(builder.getAdminUser()).toStrictEqual({
			username: 'customAdmin',
			password: 'customPassword'
		});
	});

	it('should build configuration with custom admin user', () => {
		const builder = new EnvironmentBuilder();
		builder.withAdminUser({
			username: 'customAdmin',
			password: 'customPassword'
		});
		expect(builder.build()).toStrictEqual({
			...defaultEnvironmentConfiguration,
			KC_BOOTSTRAP_ADMIN_USERNAME: 'customAdmin',
			KC_BOOTSTRAP_ADMIN_PASSWORD: 'customPassword'
		});
	});

	it('should build configuration with custom management port', () => {
		const builder = new EnvironmentBuilder();
		builder.withManagementPort(9001);
		expect(builder.build()).toStrictEqual({
			...defaultEnvironmentConfiguration,
			KC_HTTP_MANAGEMENT_PORT: '9001'
		});
	});

	it('should build configuration with custom management path', () => {
		const builder = new EnvironmentBuilder();
		builder.withManagementPath('/admin');
		expect(builder.build()).toStrictEqual({
			...defaultEnvironmentConfiguration,
			KC_HTTP_MANAGEMENT_RELATIVE_PATH: '/admin'
		});
	});

	it('should build configuration with custom hostname path', () => {
		const builder = new EnvironmentBuilder();
		builder.withHostnamePath('/auth');
		expect(builder.build()).toStrictEqual({
			...defaultEnvironmentConfiguration,
			KC_HTTP_RELATIVE_PATH: '/auth'
		});
	});

	it.each([
		['/auth/', '/auth'],
		['auth', '/auth'],
		['auth/', '/auth'],
		['//auth//', '/auth'],
		['/auth/realms', '/auth/realms'],
		['/', '/'],
		['', '/']
	])('should normalize hostname path %j to %j', (path, expected) => {
		const builder = new EnvironmentBuilder();
		builder.withHostnamePath(path);
		expect(builder.getHostnamePath()).toBe(expected);
		expect(builder.build().KC_HTTP_RELATIVE_PATH).toBe(expected);
	});
});
