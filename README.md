# keycloak-testcontainer

This package adds the ability to start Keycloak as a testcontainer in Node.js.

## Install

```
npm install keycloak-testcontainer --save-dev
```

ES module import:
```js
import KeycloakContainer from 'keycloak-testcontainer';
```

CommonJS import (this package is ESM-only, so `require` needs Node.js 22.12 or higher):
```js
const KeycloakContainer = require('keycloak-testcontainer').default;
```

## Keycloak Version Support

Currently, this package only supports the latest version of Keycloak.
Older releases will work for older versions, but don't expect new releases to work
for older Keycloak versions.

## Node Version Support

This package supports Node.js version 22 and higher. This package has been built and tested only for LTS releases.

## Using with Jest

This package is ESM-only. To use it with Jest, run Jest 30.5 or higher on Node.js 24.9 or higher with `NODE_OPTIONS=--experimental-vm-modules`.

## Example

You can start a Keycloak container with a few lines of code:

```js
import KeycloakContainer from 'keycloak-testcontainer';

describe('Keycloak Testcontainer Example', () => {

    it('should run against keycloak', async () => {
        const container = await new KeycloakContainer().start();

        // do something with the container

        await container.stop();
    });
});
```

## Features

Currently, this package provides the following features:

### Starting a container

```js
import KeycloakContainer from 'keycloak-testcontainer';

const container = await new KeycloakContainer()
    .start();
```

Every container always runs Keycloak in development mode.

### Starting a container with a custom version

You can start the container with a custom version by providing a tag (default: `latest`) to the constructor.
A list of possible values for the tag can be found on [Keycloak's repository page on quay.io](https://quay.io/repository/keycloak/keycloak?tab=tags).

```js
import KeycloakContainer from 'keycloak-testcontainer';

const container = await new KeycloakContainer({ tag: '26.0' })
    .start();
```

The example above starts Keycloak 26.0. If the tag doesn't exist on quay.io, for example `99.0`, `start()` fails with an error like this:

```
Error: (HTTP code 404) unexpected - manifest for quay.io/keycloak/keycloak:99.0 not found: manifest unknown: manifest unknown
```

### Starting a container with a custom registry

If you want to run an image from a different registry you can provide a registry to the container like so:

```js
import KeycloakContainer from 'keycloak-testcontainer';

const container = await new KeycloakContainer({
        registry: 'intern.org/keycloak/keycloak'
    })
    .start();
```

With the custom registry the testcontainer tries to start with the following image: `intern.org/keycloak/keycloak:latest`.
You also can combine this with a custom tag:

```js
import KeycloakContainer from 'keycloak-testcontainer';

const container = await new KeycloakContainer({
        registry: 'intern.org/keycloak/keycloak',
        tag: 'intern-rc-22'
    })
    .start();
```

This would result in the following image being used: `intern.org/keycloak/keycloak:intern-rc-22`

### Configuring Keycloak

You can run this testcontainer with different configuration options to obtain different Keycloak functionality. For a deeper explanation and up-to-date documentation have a look at the [Keycloak guides](https://www.keycloak.org/guides).

#### With metrics

To enable Keycloak's metrics endpoint start the container with the following command:

```js
const container = await new KeycloakContainer()
    .withMetrics()
    .start();
```

#### With features

Keycloak provides different additional or experimental features. A list of the supported features can be found [here](https://www.keycloak.org/server/features#_supported_features). To enable additional features start the container with the following command:

```js
const container = await new KeycloakContainer()
    .withFeatures([
        'docker',
        'token-exchange'
    ])
    .start();
```

#### With disabled features

Keycloak allows you to disable certain features. A list of the supported features can be found [here](https://www.keycloak.org/server/features#_supported_features). To disable certain features start the container with the following command:

```js
const container = await new KeycloakContainer()
    .withDisabledFeatures([
        'impersonation',
    ])
    .start();
```

#### With custom admin user

To start the Keycloak container with a custom admin user start the container with the following command:

```js
const container = await new KeycloakContainer()
    .withAdminUser({
        username: 'admin',
        password: 'password'
    })
    .start();
```

#### With database

Keycloak runs by default with an H2 database. To run Keycloak with a different database (for example postgres) you can start the container with the following command:

```js
const container = await new KeycloakContainer()
    .withDatabase({
        vendor: 'postgres',
        url: 'your-jdbc-url-here',
        username: 'dbuser',
        password: 'dbpassword'
    })
    .start();
```

#### With realm import

To start the Keycloak container with a custom realm you can start the container with the following command:

```js
const container = await new KeycloakContainer()
    .withRealmImport('/path/to/realm/data')
    .start();
```

#### With providers

To add custom providers start the container with the following command:

```js
const container = await new KeycloakContainer()
    .withProviders('/path/to/providers')
    .start();
```

#### With health

To enable Keycloak's health endpoint start the container with the following command:

```js
const container = await new KeycloakContainer()
    .withHealth()
    .start();
```

#### With custom hostname

To run Keycloak with a custom hostname start the container with the following command:

```js
const container = await new KeycloakContainer()
    .withHostname('localhost')
    .start();
```

#### With custom hostname path

To run Keycloak with a custom hostname path (default: `/`) start the container with the following command:

```js
const container = await new KeycloakContainer()
    .withHostnamePath('/auth')
    .start();
```

#### With management port

You can change the default management port (`9000`) with the following command:

```js
const container = await new KeycloakContainer()
    .withManagementPort(9001)
    .start();
```

#### With management path

You can change the path for the management interface (default: the hostname path, `/` if none is set) with the following command:

```js
const container = await new KeycloakContainer()
    .withManagementPath('/admin')
    .start();
```

#### With theme caching disabled

To disable theme caching start the container with the following command:

```js
const container = await new KeycloakContainer()
    .withThemeCacheDisabled()
    .start();
```

### Stopping a container

```js
import KeycloakContainer from 'keycloak-testcontainer';

const container = await new KeycloakContainer()
    .start();
await container.stop();
```

### Restarting a container

```js
import KeycloakContainer from 'keycloak-testcontainer';

const container = await new KeycloakContainer()
    .start();
await container.restart();
```

### Admin Client

It is possible to obtain an [admin client](https://www.npmjs.com/package/@keycloak/keycloak-admin-client) for the test container after starting the container. This admin client can be used to change configuration for different tests. You can obtain an admin client with the following command:

```js
const container = await new KeycloakContainer()
    .start();

const adminClient = await container.getAdminClient();
```

By default the admin client connects to the container's mapped HTTP port (`http://<host>:<mapped port>`, including a custom hostname path) and authenticates against the `master` realm with the admin credentials of the container. If you changed the admin credentials by using `withAdminUser({ username, password })` the new credentials will be used by the admin client and don't need to be passed as an option.

The admin client can be customized by passing an options object:

```js
const adminClient = await container.getAdminClient({
    realmName: 'master',
    totp: '123456'
});
```

The admin client accepts the following options:

* `baseUrl` (optional): The URL pointing to Keycloak (default: the container's mapped HTTP port, see above)
* `realmName` (optional): The name of the realm (default: `master`)
* `totp` (optional): one-time password (if required)
