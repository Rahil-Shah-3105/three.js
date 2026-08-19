const logger = console;
function Config() {
logger.debug('>>> Entering Config()');

	const name = 'threejs-editor';
	logger.debug(`Config(): name → ${name}`);

	const userLanguage = navigator.language.split( '-' )[ 0 ];
	logger.debug(`Config(): userLanguage → ${userLanguage}`);

	const suggestedLanguage = [ 'fr', 'ja', 'zh', 'ko', 'fa' ].includes( userLanguage ) ? userLanguage : 'en';
	logger.debug(`Config(): suggestedLanguage → ${suggestedLanguage}`);

	const storage = {
		'language': suggestedLanguage,

		'autosave': true,

		'project/title': '',
		'project/editable': false,
		'project/vr': false,

		'project/camera': 'perspective',

		'project/renderer/type': 'WebGLRenderer',
		'project/renderer/antialias': true,
		'project/renderer/shadows': true,
		'project/renderer/shadowType': 1, // PCF
		'project/renderer/toneMapping': 7, // NeutralToneMapping
		'project/renderer/toneMappingExposure': 1,

		'settings/history': false,

		'settings/shortcuts/translate': 'w',
		'settings/shortcuts/rotate': 'e',
		'settings/shortcuts/scale': 'r',
		'settings/shortcuts/undo': 'z',
		'settings/shortcuts/focus': 'f',
		'settings/shortcuts/perspective': 'p',
		'settings/shortcuts/orthographic': 'o'
	};

	if ( window.localStorage[ name ] === undefined ) {

		window.localStorage[ name ] = JSON.stringify( storage );

	} else {

		const data = JSON.parse( window.localStorage[ name ] );
		logger.debug(`Config(): data → ${data}`);

		for ( const key in data ) {

			storage[ key ] = data[ key ];

		}

	}

	return {

		getKey: function ( key ) {
		logger.debug(`>>> Entering getKey(key=${key})`);

		logger.debug(`<<< Exiting getKey(key=${key})`);
			return storage[ key ];

		},

		setKey: function () { // key, value, key, value ...

			for ( let i = 0, l = arguments.length; i < l; i += 2 ) {
			logger.debug('>>> Entering setKey()');

				storage[ arguments[ i ] ] = arguments[ i + 1 ];

			}

			window.localStorage[ name ] = JSON.stringify( storage );

			logger.debug('<<< Exiting setKey()');
			console.log( '[' + /\d\d\:\d\d\:\d\d/.exec( new Date() )[ 0 ] + ']', 'Saved config to LocalStorage.' );

		},

		clear: function () {
		logger.debug('>>> Entering clear()');

			delete window.localStorage[ name ];

		logger.debug('<<< Exiting clear()');
		}

	};

logger.debug('<<< Exiting Config()');
}

export { Config };
