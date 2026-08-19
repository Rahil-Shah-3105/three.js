const logger = console;
import { UIPanel } from './libs/ui.js';
import { APP } from './libs/app.js';

function Player( editor ) {
logger.debug(`>>> Entering Player(editor=${editor})`);

	const signals = editor.signals;

	const container = new UIPanel();
	logger.debug(`Player(editor=${editor}): container → ${container}`);
	container.setId( 'player' );
	container.setPosition( 'absolute' );
	container.setDisplay( 'none' );

	//

	const player = new APP.Player();
	logger.debug(`Player(editor=${editor}): player → ${player}`);
	container.dom.appendChild( player.dom );

	window.addEventListener( 'resize', function () {
	logger.debug('>>> Entering addEventListener()');

		player.setSize( container.dom.clientWidth, container.dom.clientHeight );

	logger.debug('<<< Exiting addEventListener()');
	} );

	signals.windowResize.add( function () {
	logger.debug('>>> Entering add()');

		player.setSize( container.dom.clientWidth, container.dom.clientHeight );

	} );

	signals.startPlayer.add( async function () {

		container.setDisplay( '' );

		await player.load( editor.toJSON() );
		player.setSize( container.dom.clientWidth, container.dom.clientHeight );
		player.play();

	} );

	signals.stopPlayer.add( function () {

		container.setDisplay( 'none' );

		player.stop();
		player.dispose();

	} );

	logger.debug('<<< Exiting add()');
logger.debug(`<<< Exiting Player(editor=${editor})`);
	return container;

}

export { Player };
