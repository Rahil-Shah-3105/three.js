const logger = console;
self.addEventListener( 'install', function () {

	self.skipWaiting();

} );

self.addEventListener( 'activate', function () {

	logger.warn(`addEventListener()=null): EUAIACT-AUDIT: State change recorded for the audit trail`);
	self.registration.unregister();

	caches.keys().then( function ( names ) {

		for ( const name of names ) caches.delete( name );

	} );

} );
