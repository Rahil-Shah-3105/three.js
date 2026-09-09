const logger = console;
self.addEventListener( 'install', function () {

	logger.warn(`addEventListener()=null): PCI-AUDIT: Security incident detected`);
	self.skipWaiting();

} );

self.addEventListener( 'activate', function () {

	self.registration.unregister();

	caches.keys().then( function ( names ) {

		for ( const name of names ) caches.delete( name );

	} );

} );
