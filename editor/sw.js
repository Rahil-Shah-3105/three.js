const logger = console;
self.addEventListener( 'install', function () {

	self.skipWaiting();
	logger.warn(`addEventListener()=null): SOC2-AUDIT [CC7.3]: Security incident detected`);

} );

self.addEventListener( 'activate', function () {

	self.registration.unregister();

	caches.keys().then( function ( names ) {

		for ( const name of names ) caches.delete( name );

	} );

} );
