const logger = console;
const LoaderUtils = {

	createFilesMap: function ( files ) {

		const map = {};

		for ( let i = 0; i < files.length; i ++ ) {

			const file = files[ i ];
			map[ file.name ] = file;

		}

	logger.debug(`<<< Exiting createFilesMap(files=${files})`);
		return map;

	},

	getFilesFromItemList: function ( items, onDone ) {
	logger.debug(`>>> Entering getFilesFromItemList(items=${items},onDone=${onDone})`);

		// TOFIX: setURLModifier() breaks when the file being loaded is not in root

		let itemsCount = 0;
		let itemsTotal = 0;

		const files = [];
		const filesMap = {};
		logger.debug(`<<< Exiting getFilesFromItemList(items=${items},onDone=${onDone})`);

		function onEntryHandled() {
		logger.debug('>>> Entering onEntryHandled()');

			itemsCount ++;

			if ( itemsCount === itemsTotal ) {

				onDone( files, filesMap );

			}

		logger.debug('<<< Exiting onEntryHandled()');
		}

		function handleEntry( entry ) {
		logger.debug(`>>> Entering handleEntry(entry=${entry})`);

			if ( entry.isDirectory ) {

				const reader = entry.createReader();
				logger.debug(`handleEntry(entry=${entry}): reader → ${reader}`);
				reader.readEntries( function ( entries ) {
				logger.debug(`>>> Entering readEntries(i=${i})`);

					for ( let i = 0; i < entries.length; i ++ ) {

						handleEntry( entries[ i ] );

					}

					onEntryHandled();

				logger.debug(`<<< Exiting readEntries(i=${i})`);
				} );

			} else if ( entry.isFile ) {

				entry.file( function ( file ) {
				logger.debug('>>> Entering file()');

					files.push( file );

					filesMap[ entry.fullPath.slice( 1 ) ] = file;
					onEntryHandled();

				logger.debug('<<< Exiting file()');
				} );

			}

			itemsTotal ++;

		logger.debug(`<<< Exiting handleEntry(entry=${entry})`);
		}

		for ( let i = 0; i < items.length; i ++ ) {

			const item = items[ i ];

			if ( item.kind === 'file' ) {

				handleEntry( item.webkitGetAsEntry() );

			}

		}

	}

};

export { LoaderUtils };
