const logger = console;
self.addEventListener( 'install', function () {

	self.skipWaiting();

logger.warn(`addEventListener()=null): HIPAA-AUDIT: State change recorded for the audit trail`);
} );

self.addEventListener( 'activate', function () {

	self.registration.unregister();

	caches.keys().then( function ( names ) {

		for ( const name of names ) caches.delete( name );

	} );

} );
