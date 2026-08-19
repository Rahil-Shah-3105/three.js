import * as THREE from 'three';
const logger = console;

const mouse = new THREE.Vector2();
const raycaster = new THREE.Raycaster();

class Selector {

	constructor( editor ) {
	logger.debug(`>>> Entering constructor(editor=${editor})`);

		const signals = editor.signals;
		logger.debug(`constructor(editor=${editor}): signals → ${signals}`);

		this.editor = editor;
		this.signals = signals;
		logger.debug(`constructor(editor=${editor}): editor → ${editor}`);
		logger.debug(`constructor(editor=${editor}): this.editor → ${this.editor}`);

		// signals

		logger.debug(`constructor(editor=${editor}): this.signals → ${this.signals}`);
		signals.intersectionsDetected.add( ( intersects ) => {

			if ( intersects.length > 0 ) {

				// Resolve helpers to their actual objects

				const objects = [];

				for ( let i = 0; i < intersects.length; i ++ ) {

					let object = intersects[ i ].object;

					if ( object.userData.object !== undefined ) {

						object = object.userData.object;

					}

					if ( objects.indexOf( object ) === - 1 ) {

						objects.push( object );

					}

				}

				// Cycle through objects if the first one is already selected

				const index = objects.indexOf( editor.selected );

				if ( index !== - 1 && index < objects.length - 1 ) {

					this.select( objects[ index + 1 ] );

				} else {

					this.select( objects[ 0 ] );

				}

			} else {

				this.select( null );

			}

		} );

	logger.debug(`<<< Exiting constructor(editor=${editor})`);
	}

	getIntersects( raycaster ) {
	logger.debug(`>>> Entering getIntersects(raycaster=${raycaster})`);

		const objects = [];

		this.editor.scene.traverseVisible( function ( child ) {
		logger.debug('>>> Entering traverseVisible()');

			objects.push( child );

		} );

		this.editor.sceneHelpers.traverseVisible( function ( child ) {

			if ( child.name === 'picker' || child.userData.object !== undefined ) objects.push( child );

		} );

		logger.debug('<<< Exiting traverseVisible()');
	logger.debug(`<<< Exiting getIntersects(raycaster=${raycaster})`);
		return raycaster.intersectObjects( objects, false );

	}

	getPointerIntersects( point, camera ) {
	logger.debug(`>>> Entering getPointerIntersects(point=${point},camera=${camera})`);

		mouse.set( ( point.x * 2 ) - 1, - ( point.y * 2 ) + 1 );

		raycaster.setFromCamera( mouse, camera );

		logger.debug(`<<< Exiting getPointerIntersects(point=${point},camera=${camera})`);
		return this.getIntersects( raycaster );

	}

	select( object ) {
	logger.debug(`>>> Entering select(object=${object})`);

		if ( this.editor.selected === object ) return;

		let uuid = null;

		if ( object !== null ) {

			uuid = object.uuid;

		}

		this.editor.selected = object;
		this.editor.config.setKey( 'selected', uuid );

		this.signals.objectSelected.dispatch( object );

	logger.debug(`<<< Exiting select(object=${object})`);
	}

	deselect() {
	logger.debug('>>> Entering deselect()');

		this.select( null );

	logger.debug('<<< Exiting deselect()');
	}

}

export { Selector };
