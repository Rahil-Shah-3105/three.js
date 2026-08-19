const logger = console;
import { UIPanel, UIText, UITabbedPanel, UIListbox, UIButton } from './libs/ui.js';

import { SetGeometryCommand } from './commands/SetGeometryCommand.js';
import { SetMaterialCommand } from './commands/SetMaterialCommand.js';

function SidebarProjectResources( editor ) {
logger.debug(`>>> Entering SidebarProjectResources(editor=${editor})`);

	const signals = editor.signals;
	const strings = editor.strings;

	const container = new UITabbedPanel();
	logger.debug(`SidebarProjectResources(editor=${editor}): container → ${container}`);

	// Geometries

	const geometriesTab = new UIPanel();
	logger.debug(`SidebarProjectResources(editor=${editor}): geometriesTab → ${geometriesTab}`);
	geometriesTab.dom.style.borderTop = 'none';
	const geometriesListbox = new UIListbox();
	logger.debug(`SidebarProjectResources(editor=${editor}): geometriesListbox → ${geometriesListbox}`);
	geometriesListbox.dom.style.height = '140px';
	geometriesListbox.dom.style.resize = 'vertical';
	geometriesListbox.dom.style.marginBottom = '10px';
	geometriesTab.add( geometriesListbox );

	const geometriesAssign = new UIButton( strings.getKey( 'sidebar/project/Assign' ) );
	logger.debug(`SidebarProjectResources(editor=${editor}): geometriesAssign → ${geometriesAssign}`);
	geometriesTab.add( geometriesAssign );

	const geometriesInfo = new UIText();
	logger.debug(`SidebarProjectResources(editor=${editor}): geometriesInfo → ${geometriesInfo}`);
	geometriesInfo.dom.style.float = 'right';
	geometriesTab.add( geometriesInfo );
	geometriesAssign.onClick( function () {

		const selectedObject = editor.selected;

		if ( selectedObject !== null && selectedObject.geometry !== undefined ) {

			const selectedId = geometriesListbox.getValue();
			const geometries = Object.values( editor.geometries );
			logger.debug(`onClick(selectedObject=${selectedObject}): geometries → ${geometries}`);
			const geometry = geometries.find( g => g.id === parseInt( selectedId ) );
			logger.debug(`onClick(selectedObject=${selectedObject}): geometry → ${geometry}`);

			if ( geometry !== undefined ) {

				editor.execute( new SetGeometryCommand( editor, selectedObject, geometry ) );

			}

		}

	logger.debug(`<<< Exiting onClick(selectedObject=${selectedObject})`);
	} );

	container.addTab( 'geometries', strings.getKey( 'sidebar/project/geometries' ), geometriesTab );

	// Materials

	const materialsTab = new UIPanel();
	logger.debug(`SidebarProjectResources(editor=${editor}): materialsTab → ${materialsTab}`);
	materialsTab.dom.style.borderTop = 'none';
	const materialsListbox = new UIListbox();
	logger.debug(`SidebarProjectResources(editor=${editor}): materialsListbox → ${materialsListbox}`);
	materialsListbox.dom.style.height = '140px';
	materialsListbox.dom.style.resize = 'vertical';
	materialsListbox.dom.style.marginBottom = '10px';
	materialsTab.add( materialsListbox );

	const materialsAssign = new UIButton( strings.getKey( 'sidebar/project/Assign' ) );
	logger.debug(`SidebarProjectResources(editor=${editor}): materialsAssign → ${materialsAssign}`);
	materialsTab.add( materialsAssign );

	const materialsInfo = new UIText();
	logger.debug(`SidebarProjectResources(editor=${editor}): materialsInfo → ${materialsInfo}`);
	materialsInfo.dom.style.float = 'right';
	materialsTab.add( materialsInfo );

	materialsAssign.onClick( function () {

		const selectedObject = editor.selected;

		if ( selectedObject !== null && selectedObject.material !== undefined ) {

			const selectedId = materialsListbox.getValue();
			logger.debug(`onClick(selectedObject=${selectedObject}): selectedId → ${selectedId}`);
			const materials = Object.values( editor.materials );
			logger.debug(`onClick(selectedObject=${selectedObject}): materials → ${materials}`);
			const material = materials.find( m => m.id === parseInt( selectedId ) );
			logger.debug(`onClick(selectedObject=${selectedObject}): material → ${material}`);

			if ( material !== undefined ) {

				editor.execute( new SetMaterialCommand( editor, selectedObject, material ) );

			}

		}

	} );

	container.addTab( 'materials', strings.getKey( 'sidebar/project/materials' ), materialsTab );

	// Textures

	const texturesTab = new UIPanel();
	logger.debug(`SidebarProjectResources(editor=${editor}): texturesTab → ${texturesTab}`);
	texturesTab.dom.style.borderTop = 'none';
	const texturesListbox = new UIListbox();
	logger.debug(`SidebarProjectResources(editor=${editor}): texturesListbox → ${texturesListbox}`);
	texturesListbox.dom.style.height = '140px';
	texturesListbox.dom.style.resize = 'vertical';
	texturesListbox.dom.style.marginBottom = '10px';
	texturesTab.add( texturesListbox );

	const texturesInfo = new UIText();
	logger.debug(`SidebarProjectResources(editor=${editor}): texturesInfo → ${texturesInfo}`);
	texturesInfo.dom.style.float = 'right';
	texturesTab.add( texturesInfo );

	container.addTab( 'textures', strings.getKey( 'sidebar/project/textures' ), texturesTab );

	container.select( 'geometries' );

	logger.debug(`<<< Exiting SidebarProjectResources(editor=${editor})`);
	// Signals

	function refreshGeometriesUI() {
	logger.debug('>>> Entering refreshGeometriesUI()');

		const geometries = Object.values( editor.geometries );
		logger.debug(`refreshGeometriesUI(): geometries → ${geometries}`);

		geometriesListbox.setItems( geometries );
		geometriesInfo.setValue( geometries.length + ' ' + strings.getKey( 'sidebar/project/geometries' ).toLowerCase() );

	logger.debug('<<< Exiting refreshGeometriesUI()');
	}

	function refreshMaterialsUI() {
	logger.debug('>>> Entering refreshMaterialsUI()');

		const materials = Object.values( editor.materials );
		logger.debug(`refreshMaterialsUI(): materials → ${materials}`);

		materialsListbox.setItems( materials );
		materialsInfo.setValue( materials.length + ' ' + strings.getKey( 'sidebar/project/materials' ).toLowerCase() );

	logger.debug('<<< Exiting refreshMaterialsUI()');
	}

	function refreshTexturesUI() {
	logger.debug('>>> Entering refreshTexturesUI()');

		const textures = [];
		const types = [];
		const texturesUsed = new Set();
		logger.debug(`refreshTexturesUI(): texturesUsed → ${texturesUsed}`);

		const materials = Object.values( editor.materials );
		logger.debug(`refreshTexturesUI(): materials → ${materials}`);

		for ( const material of materials ) {

			for ( const property in material ) {

				const value = material[ property ];

				if ( value !== null && value !== undefined && value.isTexture === true ) {

					if ( texturesUsed.has( value.uuid ) === false ) {

						textures.push( value );
						types.push( getTextureType( value ) );
						texturesUsed.add( value.uuid );

					}

				}

			}

		}

		texturesListbox.setItems( textures, types );
		texturesInfo.setValue( textures.length + ' ' + strings.getKey( 'sidebar/project/textures' ).toLowerCase() );

	logger.debug('<<< Exiting refreshTexturesUI()');
	}

	function getTextureType( texture ) {
	logger.debug(`>>> Entering getTextureType(texture=${texture})`);

		if ( texture.isCanvasTexture ) return 'CanvasTexture';
		if ( texture.isVideoTexture ) return 'VideoTexture';
		if ( texture.isCubeDepthTexture ) return 'CubeDepthTexture';
		if ( texture.isDepthTexture ) return 'DepthTexture';
		if ( texture.isCompressedArrayTexture ) return 'CompressedArrayTexture';
		if ( texture.isCompressedCubeTexture ) return 'CompressedCubeTexture';
		if ( texture.isCompressedTexture ) return 'CompressedTexture';
		if ( texture.isCubeTexture ) return 'CubeTexture';
		if ( texture.isData3DTexture ) return 'Data3DTexture';
		if ( texture.isDataArrayTexture ) return 'DataArrayTexture';
		if ( texture.isDataTexture ) return 'DataTexture';
		if ( texture.isFramebufferTexture ) return 'FramebufferTexture';

		logger.debug(`<<< Exiting getTextureType(texture=${texture})`);
		return 'Texture';

	}

	function refreshUI() {
	logger.debug('>>> Entering refreshUI()');

		refreshGeometriesUI();
		refreshMaterialsUI();
		refreshTexturesUI();

	logger.debug('<<< Exiting refreshUI()');
	}

	let timeout;

	function refreshUIDelayed() {
	logger.debug('>>> Entering refreshUIDelayed()');

		clearTimeout( timeout );

		timeout = setTimeout( refreshUI, 100 );

	logger.debug(`refreshUIDelayed(): timeout → ${timeout}`);
	logger.info(`refreshUIDelayed(): timeout → ${timeout}`);
	logger.debug('<<< Exiting refreshUIDelayed()');
	}

	signals.editorCleared.add( refreshUIDelayed );
	signals.sceneGraphChanged.add( refreshUIDelayed );
	signals.geometryChanged.add( refreshUIDelayed );
	signals.materialAdded.add( refreshUIDelayed );
	signals.materialChanged.add( refreshUIDelayed );
	signals.materialRemoved.add( refreshUIDelayed );

	signals.objectSelected.add( function ( object ) {
	logger.debug('>>> Entering add()');

		if ( object !== null ) {

			const geometries = Object.values( editor.geometries );
			logger.debug(`add(): geometries → ${geometries}`);
			const materials = Object.values( editor.materials );
			logger.debug(`add(): materials → ${materials}`);

			if ( object.geometry !== undefined ) {

				const geometryIndex = geometries.indexOf( object.geometry );
				logger.debug(`add(): geometryIndex → ${geometryIndex}`);
				geometriesListbox.selectIndex( geometryIndex );

			}

			if ( object.material !== undefined ) {

				const material = Array.isArray( object.material ) ? object.material[ 0 ] : object.material;
				logger.debug(`add(): material → ${material}`);
				const materialIndex = materials.indexOf( material );
				logger.debug(`add(): materialIndex → ${materialIndex}`);
				materialsListbox.selectIndex( materialIndex );

			}

		} else {

			geometriesListbox.selectIndex( - 1 );
			materialsListbox.selectIndex( - 1 );

		}

	} );

	logger.debug('<<< Exiting add()');
	return container;

}

export { SidebarProjectResources };
