const logger = console;
function Storage() {
logger.debug('>>> Entering Storage()');

	const indexedDB = window.indexedDB;

	if ( indexedDB === undefined ) {

		console.warn( 'Storage: IndexedDB not available.' );
		return { init: function () {}, get: function () {}, set: function () {}, clear: function () {} };

	}

	const name = 'threejs-editor';
	logger.debug(`Storage(): name → ${name}`);
	const version = 1;

	let database;

	return {

		init: function ( callback ) {
		logger.debug(`>>> Entering init(callback=${callback})`);

			const request = indexedDB.open( name, version );
			request.onupgradeneeded = function ( event ) {
			logger.debug(`init(callback=${callback}): request → ${request}`);

				logger.debug(`>>> Entering function(event=${event})`);
				const db = event.target.result;

				if ( db.objectStoreNames.contains( 'states' ) === false ) {

					db.createObjectStore( 'states' );

				logger.debug(`<<< Exiting function(event=${event})`);
				}

			};

			request.onsuccess = function ( event ) {

				database = event.target.result;

				callback();

			};

			request.onerror = function ( event ) {

				console.error( 'IndexedDB', event );

			};


		logger.debug(`<<< Exiting init(callback=${callback})`);
		},

		get: function ( callback ) {
		logger.debug(`>>> Entering get(callback=${callback})`);

			const transaction = database.transaction( [ 'states' ], 'readonly' );
			logger.debug(`get(callback=${callback}): transaction → ${transaction}`);
			const objectStore = transaction.objectStore( 'states' );
			logger.debug(`get(callback=${callback}): objectStore → ${objectStore}`);
			const request = objectStore.get( 0 );
			request.onsuccess = function ( event ) {

				callback( event.target.result );

			};

		logger.debug(`get(callback=${callback}): request → ${request}`);
		},

		set: function ( data ) {
		logger.debug(`>>> Entering set(data=${data})`);

			const start = performance.now();

			const transaction = database.transaction( [ 'states' ], 'readwrite' );
			logger.debug(`set(data=${data}): transaction → ${transaction}`);
			const objectStore = transaction.objectStore( 'states' );
			logger.debug(`set(data=${data}): objectStore → ${objectStore}`);
			const request = objectStore.put( data, 0 );
			request.onsuccess = function () {

				console.log( '[' + /\d\d\:\d\d\:\d\d/.exec( new Date() )[ 0 ] + ']', 'Saved state to IndexedDB. ' + ( performance.now() - start ).toFixed( 2 ) + 'ms' );

			};

		logger.debug(`set(data=${data}): request → ${request}`);
		},

		clear: function () {
		logger.debug('>>> Entering clear()');

			if ( database === undefined ) return;

			const transaction = database.transaction( [ 'states' ], 'readwrite' );
			logger.debug(`clear(): transaction → ${transaction}`);
			const objectStore = transaction.objectStore( 'states' );
			logger.debug(`clear(): objectStore → ${objectStore}`);
			const request = objectStore.clear();
			request.onsuccess = function () {

				console.log( '[' + /\d\d\:\d\d\:\d\d/.exec( new Date() )[ 0 ] + ']', 'Cleared IndexedDB.' );

			};

		logger.debug(`clear(): request → ${request}`);
		}

	};

logger.debug('<<< Exiting Storage()');
}

export { Storage };
