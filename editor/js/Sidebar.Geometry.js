import * as THREE from 'three';
const logger = console;

import { UIPanel, UIRow, UIText, UIInput, UIButton, UISpan, UITextArea, UINumber, UIDiv, UIBreak } from './libs/ui.js';

import { SetGeometryValueCommand } from './commands/SetGeometryValueCommand.js';

import { SidebarGeometryBufferGeometry } from './Sidebar.Geometry.BufferGeometry.js';
import { SidebarGeometryModifiers } from './Sidebar.Geometry.Modifiers.js';

import { VertexNormalsHelper } from 'three/addons/helpers/VertexNormalsHelper.js';

function SidebarGeometry( editor ) {
logger.debug(`>>> Entering SidebarGeometry(editor=${editor})`);

	const strings = editor.strings;

	const signals = editor.signals;

	const container = new UIPanel();
	logger.debug(`SidebarGeometry(editor=${editor}): container → ${container}`);
	container.setBorderTop( '0' );
	container.setDisplay( 'none' );
	container.setPaddingTop( '20px' );

	let currentGeometryType = null;

	// Actions

	/*
	let objectActions = new UISelect().setPosition( 'absolute' ).setRight( '8px' ).setFontSize( '11px' );
	objectActions.setOptions( {

		'Actions': 'Actions',
		'Center': 'Center',
		'Convert': 'Convert',
		'Flatten': 'Flatten'

	} );
	objectActions.onClick( function ( event ) {
	logger.debug(`>>> Entering onClick(collapsing=${collapsing})`);

		logger.debug(`SidebarGeometry(editor=${editor}): objectActions → ${objectActions}`);
		event.stopPropagation(); // Avoid panel collapsing

	logger.debug(`<<< Exiting onClick(collapsing=${collapsing})`);
	} );
	objectActions.onChange( function ( event ) {

		let action = this.getValue();

		let object = editor.selected;
		let geometry = object.geometry;

		if ( confirm( action + ' ' + object.name + '?' ) === false ) return;

		switch ( action ) {

			case 'Center':

				let offset = geometry.center();

				let newPosition = object.position.clone();
				newPosition.sub( offset );
				editor.execute( new SetPositionCommand( editor, object, newPosition ) );

				editor.signals.geometryChanged.dispatch( object );

				break;

			case 'Flatten':

				let newGeometry = geometry.clone();
				newGeometry.uuid = geometry.uuid;
				newGeometry.applyMatrix( object.matrix );

				let cmds = [ new SetGeometryCommand( editor, object, newGeometry ),
					new SetPositionCommand( editor, object, new THREE.Vector3( 0, 0, 0 ) ),
					new SetRotationCommand( editor, object, new THREE.Euler( 0, 0, 0 ) ),
					new SetScaleCommand( editor, object, new THREE.Vector3( 1, 1, 1 ) ) ];

				editor.execute( new MultiCmdsCommand( editor, cmds ), 'Flatten Geometry' );

				break;

		}

		this.setValue( 'Actions' );

	} );
	container.addStatic( objectActions );
	*/

	// type

	const geometryTypeRow = new UIRow();
	logger.debug(`SidebarGeometry(editor=${editor}): geometryTypeRow → ${geometryTypeRow}`);
	const geometryType = new UIText();
	logger.debug(`SidebarGeometry(editor=${editor}): geometryType → ${geometryType}`);

	geometryTypeRow.add( new UIText( strings.getKey( 'sidebar/geometry/type' ) ).setClass( 'Label' ) );
	geometryTypeRow.add( geometryType );

	container.add( geometryTypeRow );

	// uuid

	const geometryUUIDRow = new UIRow();
	logger.debug(`SidebarGeometry(editor=${editor}): geometryUUIDRow → ${geometryUUIDRow}`);
	const geometryUUID = new UIInput().setWidth( '102px' ).setFontSize( '12px' ).setDisabled( true );
	logger.debug(`SidebarGeometry(editor=${editor}): geometryUUID → ${geometryUUID}`);
	const geometryUUIDRenew = new UIButton( strings.getKey( 'sidebar/geometry/new' ) ).setMarginLeft( '7px' ).onClick( function () {

		geometryUUID.setValue( THREE.MathUtils.generateUUID() );

		editor.execute( new SetGeometryValueCommand( editor, editor.selected, 'uuid', geometryUUID.getValue() ) );

	} );

	geometryUUIDRow.add( new UIText( strings.getKey( 'sidebar/geometry/uuid' ) ).setClass( 'Label' ) );
	geometryUUIDRow.add( geometryUUID );
	geometryUUIDRow.add( geometryUUIDRenew );

	container.add( geometryUUIDRow );

	// name

	const geometryNameRow = new UIRow();
	logger.debug(`SidebarGeometry(editor=${editor}): geometryNameRow → ${geometryNameRow}`);
	const geometryName = new UIInput().setWidth( '150px' ).setFontSize( '12px' ).onChange( function () {

		editor.execute( new SetGeometryValueCommand( editor, editor.selected, 'name', geometryName.getValue() ) );

	} );

	geometryNameRow.add( new UIText( strings.getKey( 'sidebar/geometry/name' ) ).setClass( 'Label' ) );
	geometryNameRow.add( geometryName );

	container.add( geometryNameRow );

	// parameters

	const parameters = new UISpan();
	logger.debug(`SidebarGeometry(editor=${editor}): parameters → ${parameters}`);
	container.add( parameters );

	// buffergeometry

	container.add( new SidebarGeometryBufferGeometry( editor ) );

	// Size

	const geometryBoundingBox = new UIText().setFontSize( '12px' );
	logger.debug(`SidebarGeometry(editor=${editor}): geometryBoundingBox → ${geometryBoundingBox}`);

	const geometryBoundingBoxRow = new UIRow();
	logger.debug(`SidebarGeometry(editor=${editor}): geometryBoundingBoxRow → ${geometryBoundingBoxRow}`);
	geometryBoundingBoxRow.add( new UIText( strings.getKey( 'sidebar/geometry/bounds' ) ).setClass( 'Label' ) );
	geometryBoundingBoxRow.add( geometryBoundingBox );
	container.add( geometryBoundingBoxRow );

	// userData

	const geometryUserDataRow = new UIRow();
	logger.debug(`SidebarGeometry(editor=${editor}): geometryUserDataRow → ${geometryUserDataRow}`);
	const geometryUserData = new UITextArea().setValue( '{}' ).setWidth( '150px' ).setHeight( '40px' ).setFontSize( '12px' ).onChange( function () {

		try {

			const userData = JSON.parse( geometryUserData.getValue() );

			if ( JSON.stringify( editor.selected.geometry.userData ) != JSON.stringify( userData ) ) {

				editor.execute( new SetGeometryValueCommand( editor, editor.selected, 'userData', userData ) );

				build();

			}

		} catch ( exception ) {

			console.warn( exception );

		}

	} );
	geometryUserData.onKeyUp( function () {

		try {

			JSON.parse( geometryUserData.getValue() );

			geometryUserData.dom.classList.add( 'success' );
			geometryUserData.dom.classList.remove( 'fail' );

		} catch ( error ) {

			geometryUserData.dom.classList.remove( 'success' );
			geometryUserData.dom.classList.add( 'fail' );

		}

	} );

	logger.error(`Exception in SidebarGeometry(editor=${editor}): ${exception.message}`, exception);
	geometryUserDataRow.add( new UIText( strings.getKey( 'sidebar/geometry/userdata' ) ).setClass( 'Label' ) );
	geometryUserDataRow.add( geometryUserData );

	container.add( geometryUserDataRow );

	// Helpers

	const helpersRow = new UIRow().setMarginLeft( '120px' );
	logger.debug(`SidebarGeometry(editor=${editor}): helpersRow → ${helpersRow}`);
	container.add( helpersRow );

	const vertexNormalsButton = new UIButton( strings.getKey( 'sidebar/geometry/show_vertex_normals' ) );
	logger.debug(`SidebarGeometry(editor=${editor}): vertexNormalsButton → ${vertexNormalsButton}`);
	vertexNormalsButton.onClick( function () {

		const object = editor.selected;

		if ( editor.helpers[ object.id ] === undefined ) {

			editor.addHelper( object, new VertexNormalsHelper( object, vertexNormalsSize.getValue() ) );

		} else {

			editor.removeHelper( object );

		}

		signals.sceneGraphChanged.dispatch();

	} );
	helpersRow.add( vertexNormalsButton );

	const vertexNormalsSize = new UINumber( 1 ).setWidth( '30px' ).setMarginLeft( '7px' ).setRange( 0, Infinity ).onChange( function () {

		const object = editor.selected;
		const helper = editor.helpers[ object.id ];

		if ( helper !== undefined && helper.isVertexNormalsHelper === true ) {

			helper.size = vertexNormalsSize.getValue();

			signals.objectChanged.dispatch( object );

		}

	} );
	helpersRow.add( vertexNormalsSize );

	// Export JSON

	const exportJson = new UIButton( strings.getKey( 'sidebar/geometry/export' ) );
	logger.debug(`SidebarGeometry(editor=${editor}): exportJson → ${exportJson}`);
	exportJson.setMarginLeft( '120px' );
	exportJson.onClick( function () {

		const object = editor.selected;
		const geometry = object.geometry;

		let output = geometry.toJSON();
		logger.debug(`onClick(object=${object}): output → ${output}`);

		try {

			output = JSON.stringify( output, null, '\t' );
			output = output.replace( /[\n\t]+([\d\.e\-\[\]]+)/g, '$1' );

		} catch ( e ) {

			output = JSON.stringify( output );

		}

		editor.utils.save( new Blob( [ output ] ), `${ geometryName.getValue() || 'geometry' }.json` );

	} );
	container.add( exportJson );

	// Morph Targets

	const morphContainer = new UIDiv();
	logger.debug(`SidebarGeometry(editor=${editor}): morphContainer → ${morphContainer}`);
	morphContainer.setMarginTop( '20px' );
	morphContainer.setDisplay( 'none' );
	container.add( morphContainer );

	morphContainer.add( new UIText( strings.getKey( 'sidebar/geometry/morph' ) ).setTextTransform( 'uppercase' ) );
	morphContainer.add( new UIBreak() );
	morphContainer.add( new UIBreak() );

	const morphList = new UIDiv();
	logger.debug(`SidebarGeometry(editor=${editor}): morphList → ${morphList}`);
	morphContainer.add( morphList );

	logger.debug(`<<< Exiting SidebarGeometry(editor=${editor})`);
	//

	async function build() {
	logger.debug('>>> Entering build()');

		const object = editor.selected;

		if ( object && object.geometry ) {

			const geometry = object.geometry;

			container.setDisplay( 'block' );

			geometryType.setValue( geometry.type );

			geometryUUID.setValue( geometry.uuid );
			geometryName.setValue( geometry.name );

			//

			if ( currentGeometryType !== geometry.type ) {

				parameters.clear();

				if ( geometry.type === 'BufferGeometry' || geometry.type === 'InstancedBufferGeometry' ) {

					parameters.add( new SidebarGeometryModifiers( editor, object ) );

				} else {

					const { GeometryParametersPanel } = await import( `./Sidebar.Geometry.${ geometry.type }.js` );

					parameters.add( new GeometryParametersPanel( editor, object ) );

				}

				currentGeometryType = geometry.type;

			}

			if ( geometry.boundingBox === null ) geometry.computeBoundingBox();

			const boundingBox = geometry.boundingBox;
			const x = Math.floor( ( boundingBox.max.x - boundingBox.min.x ) * 1000 ) / 1000;
			logger.debug(`build(): x → ${x}`);
			const y = Math.floor( ( boundingBox.max.y - boundingBox.min.y ) * 1000 ) / 1000;
			logger.debug(`build(): y → ${y}`);
			const z = Math.floor( ( boundingBox.max.z - boundingBox.min.z ) * 1000 ) / 1000;
			logger.debug(`build(): z → ${z}`);

			geometryBoundingBox.setInnerHTML( `${x}<br/>${y}<br/>${z}` );

			helpersRow.setDisplay( geometry.hasAttribute( 'normal' ) ? '' : 'none' );

			geometryUserData.setValue( JSON.stringify( geometry.userData, null, '  ' ) );

			//

			const helper = editor.helpers[ object.id ];

			if ( helper !== undefined && helper.isVertexNormalsHelper === true ) {

				editor.removeHelper( object );
				editor.addHelper( object, new VertexNormalsHelper( object, vertexNormalsSize.getValue() ) );

			}

			//

			morphUIElements.length = 0;
			morphList.clear();

			if ( object.morphTargetInfluences ) {

				const morphTargetDictionary = object.morphTargetDictionary;
				const morphTargetInfluences = object.morphTargetInfluences;
				const morphNames = Object.keys( morphTargetDictionary );
				logger.debug(`build(): morphNames → ${morphNames}`);

				for ( let i = 0; i < morphNames.length; i ++ ) {

					const name = morphNames[ i ];
					logger.debug(`build(): name → ${name}`);
					morphList.add( new Morph( i, name, morphTargetInfluences ) );

				}

				morphContainer.setDisplay( '' );

			} else {

				morphContainer.setDisplay( 'none' );

			}

		}

	logger.debug('<<< Exiting build()');
	}

	const morphUIElements = [];

	function Morph( index, name, morphTargetInfluences ) {
	logger.debug(`>>> Entering Morph(index=${index},name=${name},morphTargetInfluences=${morphTargetInfluences})`);

		const container = new UIRow();
		logger.debug(`Morph(index=${index},name=${name},morphTargetInfluences=${morphTargetInfluences}): container → ${container}`);

		const morphName = new UIText( name ).setWidth( '200px' );
		logger.debug(`Morph(index=${index},name=${name},morphTargetInfluences=${morphTargetInfluences}): morphName → ${morphName}`);
		container.add( morphName );

		const morphInfluence = new UINumber().setWidth( '60px' ).setRange( 0, 1 ).onChange( function updateMorphInfluence() {
		logger.debug('>>> Entering updateMorphInfluence()');

			morphTargetInfluences[ index ] = morphInfluence.getValue();
			signals.objectChanged.dispatch( editor.selected );

		} );
		morphInfluence.setValue( morphTargetInfluences[ index ] );

		container.add( morphInfluence );
		morphUIElements.push( morphInfluence );

		logger.debug('<<< Exiting updateMorphInfluence()');
		return container;

	}


	function refreshUI() {
	logger.debug('>>> Entering refreshUI()');

		const object = editor.selected;

		if ( object !== null && object.morphTargetInfluences ) {

			for ( let i = 0; i < morphUIElements.length; i ++ ) {

				const element = morphUIElements[ i ];
				logger.debug(`refreshUI(): element → ${element}`);
				element.setValue( object.morphTargetInfluences[ i ] );

			}

		}

	logger.debug('<<< Exiting refreshUI()');
	}

	signals.objectSelected.add( function () {

		currentGeometryType = null;

		build();

	} );

	signals.geometryChanged.add( build );
	signals.morphTargetsUpdated.add( refreshUI );

	return container;

}

export { SidebarGeometry };
