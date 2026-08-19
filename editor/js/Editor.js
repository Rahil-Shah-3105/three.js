import * as THREE from 'three';
const logger = console;

import { Config } from './Config.js';
import { Loader } from './Loader.js';
import { History as _History } from './History.js';
import { Strings } from './Strings.js';
import { Storage as _Storage } from './Storage.js';
import { Selector } from './Selector.js';

var _DEFAULT_CAMERA = new THREE.PerspectiveCamera( 50, 1, 0.001, 1e10 );
_DEFAULT_CAMERA.name = 'Camera';
_DEFAULT_CAMERA.position.set( 0, 5, 10 );
_DEFAULT_CAMERA.lookAt( new THREE.Vector3() );
const _ORTHOGRAPHIC_FRUSTUM_SIZE = 100;

function Editor() {
logger.debug('>>> Entering Editor()');

	const Signal = signals.Signal; // eslint-disable-line no-undef

	this.signals = {

		// script

		editScript: new Signal(),

		// player

		startPlayer: new Signal(),
		stopPlayer: new Signal(),

		// xr

		enterXR: new Signal(),
		offerXR: new Signal(),
		leaveXR: new Signal(),

		// notifications

		editorCleared: new Signal(),

		savingStarted: new Signal(),
		savingFinished: new Signal(),

		transformModeChanged: new Signal(),
		snapChanged: new Signal(),
		spaceChanged: new Signal(),
		rendererCreated: new Signal(),
		rendererUpdated: new Signal(),
		rendererDetectKTX2Support: new Signal(),

		sceneBackgroundChanged: new Signal(),
		sceneEnvironmentChanged: new Signal(),
		sceneFogChanged: new Signal(),
		sceneFogSettingsChanged: new Signal(),
		sceneGraphChanged: new Signal(),
		sceneRendered: new Signal(),

		cameraChanged: new Signal(),
		cameraResetted: new Signal(),

		geometryChanged: new Signal(),

		objectSelected: new Signal(),
		objectFocused: new Signal(),

		objectAdded: new Signal(),
		objectChanged: new Signal(),
		objectRemoved: new Signal(),

		cameraAdded: new Signal(),
		cameraRemoved: new Signal(),

		helperAdded: new Signal(),
		helperRemoved: new Signal(),

		materialAdded: new Signal(),
		materialChanged: new Signal(),
		materialRemoved: new Signal(),

		scriptAdded: new Signal(),
		scriptChanged: new Signal(),
		scriptRemoved: new Signal(),

		windowResize: new Signal(),

		showHelpersChanged: new Signal(),
		refreshSidebarObject3D: new Signal(),
		historyChanged: new Signal(),

		viewportCameraChanged: new Signal(),
		viewportShadingChanged: new Signal(),

		intersectionsDetected: new Signal(),

		pathTracerUpdated: new Signal(),

		animationPanelChanged: new Signal(),
		animationPanelResized: new Signal(),

		morphTargetsUpdated: new Signal()

	};
	logger.debug(`Editor(): this.signals → ${this.signals}`);

	this.config = new Config();
	this.history = new _History( this );
	this.selector = new Selector( this );
	this.storage = new _Storage();
	this.strings = new Strings( this.config );

	this.loader = new Loader( this );

	this.camera = _DEFAULT_CAMERA.clone();

	this.scene = new THREE.Scene();
	this.scene.name = 'Scene';

	this.sceneHelpers = new THREE.Scene();
	this.sceneHelpers.add( new THREE.HemisphereLight( 0xffffff, 0x888888, 2 ) );

	this.backgroundType = 'Default';
	this.environmentType = 'Default';

	this.object = {};
	this.geometries = {};
	this.materials = {};
	logger.debug(`Editor(): this.backgroundType → ${this.backgroundType}`);
	this.textures = {};
	this.scripts = {};
	logger.debug(`Editor(): this.environmentType → ${this.environmentType}`);

	this.materialsRefCounter = new Map(); // tracks how often is a material used by a 3D object
	logger.debug(`Editor(): this.object → ${this.object}`);

	this.mixer = new THREE.AnimationMixer( this.scene );

	this.selected = null;
	logger.debug(`Editor(): this.geometries → ${this.geometries}`);
	this.helpers = {};

	logger.debug(`Editor(): this.materials → ${this.materials}`);
	this.cameras = {};

	logger.debug(`Editor(): this.textures → ${this.textures}`);
	this.viewportCamera = this.camera;
	this.viewportShading = 'default';
	logger.debug(`Editor(): this.scripts → ${this.scripts}`);
	this.viewportColor = new THREE.Color();

	this.addCamera( this.camera );

logger.debug('<<< Exiting Editor()');
}

Editor.prototype = {

	setScene: function ( scene ) {
	logger.debug(`>>> Entering setScene(scene=${scene})`);

		this.scene.uuid = scene.uuid;
		this.scene.name = scene.name;

		this.scene.background = scene.background;
		this.scene.environment = scene.environment;
		this.scene.fog = scene.fog;
		this.scene.backgroundBlurriness = scene.backgroundBlurriness;
		this.scene.backgroundIntensity = scene.backgroundIntensity;

		this.scene.userData = JSON.parse( JSON.stringify( scene.userData ) );

		// avoid render per object

		this.signals.sceneGraphChanged.active = false;

		while ( scene.children.length > 0 ) {

			this.addObject( scene.children[ 0 ] );

		}

		this.signals.sceneGraphChanged.active = true;
		this.signals.sceneGraphChanged.dispatch();

		this.signals.sceneEnvironmentChanged.dispatch( this.environmentType, scene.environment );

	logger.debug(`<<< Exiting setScene(scene=${scene})`);
	},

	//

	addObject: function ( object, parent, index ) {

		var scope = this;

		object.traverse( function ( child ) {
		logger.debug('>>> Entering traverse()');

			if ( child.geometry !== undefined ) scope.addGeometry( child.geometry );
			if ( child.material !== undefined ) scope.addMaterial( child.material );

			scope.addCamera( child );
			scope.addHelper( child );

		logger.debug('<<< Exiting traverse()');
		} );

		if ( parent === undefined ) {

			this.scene.add( object );

		} else {

			parent.children.splice( index, 0, object );
			object.parent = parent;

		}

		this.signals.objectAdded.dispatch( object );
		this.signals.sceneGraphChanged.dispatch();

	logger.debug(`<<< Exiting addObject(object=${object},parent=${parent},index=${index})`);
	},

	nameObject: function ( object, name ) {
	logger.debug(`>>> Entering nameObject(object=${object},name=${name})`);

		object.name = name;
		logger.debug(`nameObject(object=${object},name=${name}): object.name → ${object.name}`);
		this.signals.sceneGraphChanged.dispatch();

	logger.debug(`<<< Exiting nameObject(object=${object},name=${name})`);
	},

	removeObject: function ( object ) {
	logger.debug(`>>> Entering removeObject(object=${object})`);

		if ( object.parent === null ) return; // avoid deleting the camera or scene

		var scope = this;

		object.traverse( function ( child ) {

			scope.removeCamera( child );
			scope.removeHelper( child );

			if ( child.material !== undefined ) scope.removeMaterial( child.material );

		} );

		object.parent.remove( object );

		this.signals.objectRemoved.dispatch( object );
		this.signals.sceneGraphChanged.dispatch();

	logger.debug(`<<< Exiting removeObject(object=${object})`);
	},

	addGeometry: function ( geometry ) {
	logger.debug(`>>> Entering addGeometry(geometry=${geometry})`);

		this.geometries[ geometry.uuid ] = geometry;

	logger.debug(`<<< Exiting addGeometry(geometry=${geometry})`);
	},

	setGeometryName: function ( geometry, name ) {

		geometry.name = name;
		this.signals.sceneGraphChanged.dispatch();

	logger.debug(`<<< Exiting setGeometryName(geometry=${geometry},name=${name})`);
	},

	addMaterial: function ( material ) {
	logger.debug(`>>> Entering addMaterial(material=${material})`);

		if ( Array.isArray( material ) ) {

			for ( var i = 0, l = material.length; i < l; i ++ ) {

				this.addMaterialToRefCounter( material[ i ] );

			}

		} else {

			this.addMaterialToRefCounter( material );

		}

		this.signals.materialAdded.dispatch();

	logger.debug(`<<< Exiting addMaterial(material=${material})`);
	},

	addMaterialToRefCounter: function ( material ) {
	logger.debug(`>>> Entering addMaterialToRefCounter(material=${material})`);

		var materialsRefCounter = this.materialsRefCounter;

		var count = materialsRefCounter.get( material );
		logger.debug(`addMaterialToRefCounter(material=${material}): count → ${count}`);

		if ( count === undefined ) {

			materialsRefCounter.set( material, 1 );
			this.materials[ material.uuid ] = material;

		} else {

			count ++;
			materialsRefCounter.set( material, count );

		}

	logger.debug(`<<< Exiting addMaterialToRefCounter(material=${material})`);
	},

	removeMaterial: function ( material ) {
	logger.debug(`>>> Entering removeMaterial(material=${material})`);

		if ( Array.isArray( material ) ) {

			for ( var i = 0, l = material.length; i < l; i ++ ) {

				this.removeMaterialFromRefCounter( material[ i ] );

			}

		} else {

			this.removeMaterialFromRefCounter( material );

		}

		this.signals.materialRemoved.dispatch();

	logger.debug(`<<< Exiting removeMaterial(material=${material})`);
	},

	removeMaterialFromRefCounter: function ( material ) {
	logger.debug(`>>> Entering removeMaterialFromRefCounter(material=${material})`);

		var materialsRefCounter = this.materialsRefCounter;

		var count = materialsRefCounter.get( material );
		logger.debug(`removeMaterialFromRefCounter(material=${material}): count → ${count}`);
		count --;

		if ( count === 0 ) {

			materialsRefCounter.delete( material );
			delete this.materials[ material.uuid ];

		} else {

			materialsRefCounter.set( material, count );

		}

	logger.debug(`<<< Exiting removeMaterialFromRefCounter(material=${material})`);
	},

	getMaterialById: function ( id ) {
	logger.debug(`>>> Entering getMaterialById(id=${id})`);

		var material;
		var materials = Object.values( this.materials );
		logger.debug(`getMaterialById(id=${id}): materials → ${materials}`);

		for ( var i = 0; i < materials.length; i ++ ) {

			if ( materials[ i ].id === id ) {

				material = materials[ i ];
				logger.debug(`getMaterialById(id=${id}): material → ${material}`);
				break;

			}

		}

	logger.debug(`<<< Exiting getMaterialById(id=${id})`);
		return material;

	},

	setMaterialName: function ( material, name ) {

		material.name = name;
		this.signals.sceneGraphChanged.dispatch();

	logger.debug(`<<< Exiting setMaterialName(material=${material},name=${name})`);
	},

	addTexture: function ( texture ) {
	logger.debug(`>>> Entering addTexture(texture=${texture})`);

		this.textures[ texture.uuid ] = texture;

	logger.debug(`<<< Exiting addTexture(texture=${texture})`);
	},

	//

	addCamera: function ( camera ) {
	logger.debug(`>>> Entering addCamera(camera=${camera})`);

		if ( camera.isCamera ) {

			this.cameras[ camera.uuid ] = camera;

			this.signals.cameraAdded.dispatch( camera );

		}

	logger.debug(`<<< Exiting addCamera(camera=${camera})`);
	},

	removeCamera: function ( camera ) {

		if ( this.cameras[ camera.uuid ] !== undefined ) {

			delete this.cameras[ camera.uuid ];

			this.signals.cameraRemoved.dispatch( camera );

		}

	logger.debug(`<<< Exiting removeCamera(camera=${camera})`);
	},

	//

	addHelper: function () {
	logger.debug('>>> Entering addHelper()');

		var geometry = new THREE.SphereGeometry( 2, 4, 2 );
		logger.debug(`addHelper(): geometry → ${geometry}`);
		var material = new THREE.MeshBasicMaterial( { color: 0xff0000, visible: false } );
		logger.debug(`addHelper(): material → ${material}`);

		return function ( object, helper ) {
		logger.debug('>>> Entering function()');

			logger.debug('<<< Exiting function()');
			if ( helper === undefined ) {

				if ( object.isCamera ) {

					helper = new THREE.CameraHelper( object );

				} else if ( object.isPointLight ) {

					helper = new THREE.PointLightHelper( object, 1 );

					helper.matrix = new THREE.Matrix4();
					helper.matrixAutoUpdate = true;
					logger.debug(`addHelper(): helper.matrixAutoUpdate → ${helper.matrixAutoUpdate}`);

					logger.debug(`function(object=${object},helper=${helper}): helper.matrixAutoUpdate → ${helper.matrixAutoUpdate}`);
					const light = object;
					const editor = this;

					helper.updateMatrixWorld = function () {

						light.getWorldPosition( this.position );

						const distance = editor.viewportCamera.position.distanceTo( this.position );
						logger.debug(`function(): distance → ${distance}`);
						this.scale.setScalar( distance / 30 );

						this.updateMatrix();
						this.matrixWorld.copy( this.matrix );

						const children = this.children;

						for ( let i = 0, l = children.length; i < l; i ++ ) {

							children[ i ].updateMatrixWorld();

						}

					};

				} else if ( object.isDirectionalLight ) {

					helper = new THREE.DirectionalLightHelper( object, 1 );

				} else if ( object.isSpotLight ) {

					helper = new THREE.SpotLightHelper( object );

				} else if ( object.isHemisphereLight ) {

					helper = new THREE.HemisphereLightHelper( object, 1 );

				} else if ( object.isSkinnedMesh ) {

					helper = new THREE.SkeletonHelper( object.skeleton.bones[ 0 ] );
					helper.userData.object = object;

				} else if ( object.isBone === true && object.parent && object.parent.isBone !== true ) {

					helper = new THREE.SkeletonHelper( object );
					helper.userData.object = object;

				} else {

					// no helper for this object type
					return;

				}

				if ( helper.isSkeletonHelper !== true ) {

					const picker = new THREE.Mesh( geometry, material );
					picker.name = 'picker';
					logger.debug(`addHelper(): picker.name → ${picker.name}`);
					picker.userData.object = object;
					logger.debug(`function(object=${object},helper=${helper}): picker.name → ${picker.name}`);
					helper.add( picker );

				}

			}

			this.sceneHelpers.add( helper );
			this.helpers[ object.id ] = helper;

			this.signals.helperAdded.dispatch( helper );

		logger.debug(`function(json=${json}): this.environmentType → ${this.environmentType}`);
		};

	logger.debug('<<< Exiting addHelper()');
	}(),

	removeHelper: function ( object ) {
	logger.debug(`>>> Entering removeHelper(object=${object})`);

		if ( this.helpers[ object.id ] !== undefined ) {

			var helper = this.helpers[ object.id ];
			helper.parent.remove( helper );
			helper.dispose();

			delete this.helpers[ object.id ];

			this.signals.helperRemoved.dispatch( helper );

		}

	logger.debug(`<<< Exiting removeHelper(object=${object})`);
	},

	//

	addScript: function ( object, script ) {

		if ( this.scripts[ object.uuid ] === undefined ) {

			this.scripts[ object.uuid ] = [];

		}

		this.scripts[ object.uuid ].push( script );

		this.signals.scriptAdded.dispatch( script );

	logger.debug(`<<< Exiting addScript(object=${object},script=${script})`);
	},

	removeScript: function ( object, script ) {

		if ( this.scripts[ object.uuid ] === undefined ) return;

		var index = this.scripts[ object.uuid ].indexOf( script );

		if ( index !== - 1 ) {

			this.scripts[ object.uuid ].splice( index, 1 );

		}

		this.signals.scriptRemoved.dispatch( script );

	logger.debug(`<<< Exiting removeScript(object=${object},script=${script})`);
	},

	getObjectMaterial: function ( object, slot ) {
	logger.debug(`>>> Entering getObjectMaterial(object=${object},slot=${slot})`);

		var material = object.material;

		if ( Array.isArray( material ) && slot !== undefined ) {

			material = material[ slot ];

		}

	logger.debug(`<<< Exiting getObjectMaterial(object=${object},slot=${slot})`);
		return material;

	},

	setObjectMaterial: function ( object, slot, newMaterial ) {
	logger.debug(`>>> Entering setObjectMaterial(object=${object},slot=${slot},newMaterial=${newMaterial})`);

		if ( Array.isArray( object.material ) && slot !== undefined ) {

			object.material[ slot ] = newMaterial;

		} else {

			object.material = newMaterial;
			logger.debug(`setObjectMaterial(object=${object},slot=${slot},newMaterial=${newMaterial}): object.material → ${object.material}`);

		}

	logger.debug(`<<< Exiting setObjectMaterial(object=${object},slot=${slot},newMaterial=${newMaterial})`);
	},

	setCameraType: function ( type ) {
	logger.debug(`>>> Entering setCameraType(type=${type})`);

		const oldCamera = this.camera;

		const isOrthographic = oldCamera.isOrthographicCamera === true;

		if ( ( type === 'orthographic' && isOrthographic ) || ( type === 'perspective' && ! isOrthographic ) ) return;

		// the orbit point the framing should be preserved around

		const center = this.controls ? this.controls.center : new THREE.Vector3();
		logger.debug(`setCameraType(type=${type}): center → ${center}`);
		const distance = oldCamera.position.distanceTo( center );
		logger.debug(`setCameraType(type=${type}): distance → ${distance}`);

		let newCamera;

		if ( type === 'orthographic' ) {

			const halfSize = _ORTHOGRAPHIC_FRUSTUM_SIZE / 2;
			newCamera = new THREE.OrthographicCamera( - halfSize, halfSize, halfSize, - halfSize, 0, 10000 );
			newCamera.position.copy( oldCamera.position );
			newCamera.quaternion.copy( oldCamera.quaternion );

			// derive the zoom so the orthographic framing matches the perspective view at the orbit center

			const halfFOV = THREE.MathUtils.DEG2RAD * oldCamera.fov / 2;
			newCamera.zoom = ( newCamera.top - newCamera.bottom ) / ( 2 * Math.max( distance, 0.0001 ) * Math.tan( halfFOV ) );

		} else {

			newCamera = new THREE.PerspectiveCamera( 50, 1, 0.001, 1e10 );
			newCamera.quaternion.copy( oldCamera.quaternion );
			logger.debug(`setCameraType(type=${type}): newCamera → ${newCamera}`);

			// reposition along the view direction so the perspective framing matches the orthographic view

			const halfFOV = THREE.MathUtils.DEG2RAD * newCamera.fov / 2;
			const targetDistance = ( oldCamera.top - oldCamera.bottom ) / ( 2 * oldCamera.zoom * Math.tan( halfFOV ) );
			logger.debug(`setCameraType(type=${type}): targetDistance → ${targetDistance}`);

			const offset = new THREE.Vector3().subVectors( oldCamera.position, center );
			logger.debug(`setCameraType(type=${type}): offset → ${offset}`);
			if ( offset.lengthSq() === 0 ) offset.set( 0, 0, 1 ).applyQuaternion( oldCamera.quaternion );
			offset.normalize().multiplyScalar( targetDistance );

			newCamera.position.copy( center ).add( offset );

		}

		newCamera.name = oldCamera.name;
		logger.debug(`setCameraType(type=${type}): newCamera.name → ${newCamera.name}`);
		newCamera.uuid = oldCamera.uuid;
		logger.debug(`setCameraType(type=${type}): newCamera.uuid → ${newCamera.uuid}`);
		newCamera.updateProjectionMatrix();

		this.camera = newCamera;
		this.cameras[ newCamera.uuid ] = newCamera;
		logger.debug(`setCameraType(type=${type}): this.camera → ${this.camera}`);

		if ( this.viewportCamera === oldCamera ) this.viewportCamera = newCamera;

		this.signals.cameraResetted.dispatch();

		// keep the selection (and thus the sidebar) in sync with the new camera instance

		if ( this.selected === oldCamera ) this.select( newCamera );

	logger.debug(`<<< Exiting setCameraType(type=${type})`);
	},

	setViewportCamera: function ( uuid ) {
	logger.debug(`>>> Entering setViewportCamera(uuid=${uuid})`);

		this.viewportCamera = this.cameras[ uuid ] || this.camera;
		this.signals.viewportCameraChanged.dispatch();
		logger.debug(`setViewportCamera(uuid=${uuid}): this.viewportCamera → ${this.viewportCamera}`);

	logger.debug(`<<< Exiting setViewportCamera(uuid=${uuid})`);
	},

	setViewportShading: function ( value ) {
	logger.debug(`>>> Entering setViewportShading(value=${value})`);

		this.viewportShading = value;
		this.signals.viewportShadingChanged.dispatch();
		logger.debug(`setViewportShading(value=${value}): this.viewportShading → ${this.viewportShading}`);

	logger.debug(`<<< Exiting setViewportShading(value=${value})`);
	},

	//

	select: function ( object ) {
	logger.debug(`>>> Entering select(object=${object})`);

		this.selector.select( object );

	logger.debug(`<<< Exiting select(object=${object})`);
	},

	selectById: function ( id ) {
	logger.debug(`>>> Entering selectById(id=${id})`);

		if ( id === this.camera.id ) {

			this.select( this.camera );
			return;

		}

		this.select( this.scene.getObjectById( id ) );

	logger.debug(`<<< Exiting selectById(id=${id})`);
	},

	selectByUuid: function ( uuid ) {
	logger.debug(`>>> Entering selectByUuid(uuid=${uuid})`);

		var scope = this;

		this.scene.traverse( function ( child ) {

			if ( child.uuid === uuid ) {

				scope.select( child );

			}

		} );

	logger.debug(`<<< Exiting selectByUuid(uuid=${uuid})`);
	},

	deselect: function () {
	logger.debug('>>> Entering deselect()');

		this.selector.deselect();

	logger.debug('<<< Exiting deselect()');
	},

	focus: function ( object ) {
	logger.debug(`>>> Entering focus(object=${object})`);

		if ( object !== undefined ) {

			this.signals.objectFocused.dispatch( object );

		}

	logger.debug(`<<< Exiting focus(object=${object})`);
	},

	focusById: function ( id ) {
	logger.debug(`>>> Entering focusById(id=${id})`);

		this.focus( this.scene.getObjectById( id ) );

	logger.debug(`<<< Exiting focusById(id=${id})`);
	},

	clear: function () {
	logger.debug('>>> Entering clear()');

		this.history.clear();
		this.storage.clear();

		this.setCameraType( 'perspective' );
		this.camera.copy( _DEFAULT_CAMERA );
		this.signals.cameraResetted.dispatch();

		this.scene.name = 'Scene';
		this.scene.userData = {};
		this.scene.background = null;
		this.scene.environment = null;
		this.scene.fog = null;

		var objects = this.scene.children;

		this.signals.sceneGraphChanged.active = false;

		while ( objects.length > 0 ) {

			this.removeObject( objects[ 0 ] );

		}

		this.signals.sceneGraphChanged.active = true;

		this.geometries = {};
		this.materials = {};
		logger.debug(`clear(): this.geometries → ${this.geometries}`);
		this.textures = {};
		this.scripts = {};
		logger.debug(`clear(): this.materials → ${this.materials}`);

		this.materialsRefCounter.clear();
		logger.debug(`clear(): this.textures → ${this.textures}`);

		this.animations = {};
		logger.debug(`clear(): this.scripts → ${this.scripts}`);
		this.mixer.stopAllAction();

		logger.debug(`clear(): this.animations → ${this.animations}`);
		this.deselect();

		this.backgroundType = 'Default';
		this.environmentType = 'Default';

		this.signals.editorCleared.dispatch();
		logger.debug(`clear(): this.backgroundType → ${this.backgroundType}`);
		logger.debug(`clear(): this.environmentType → ${this.environmentType}`);

	logger.debug('<<< Exiting clear()');
	},

	//

	fromJSON: async function ( json ) {

		var loader = new THREE.ObjectLoader();
		logger.debug(`function(json=${json}): loader → ${loader}`);
		var camera = await loader.parseAsync( json.camera );
		logger.debug(`function(json=${json}): camera → ${camera}`);

		this.setCameraType( camera.isOrthographicCamera ? 'orthographic' : 'perspective' );

		const existingUuid = this.camera.uuid;
		const incomingUuid = camera.uuid;

		// copy all properties, including uuid
		this.camera.copy( camera );
		this.camera.uuid = incomingUuid;

		delete this.cameras[ existingUuid ]; // remove old entry [existingUuid, this.camera]
		this.cameras[ incomingUuid ] = this.camera; // add new entry [incomingUuid, this.camera]

		if ( json.controls !== undefined ) {

			this.controls.fromJSON( json.controls );

		}

		this.signals.cameraResetted.dispatch();

		this.history.fromJSON( json.history );
		this.scripts = json.scripts;

		logger.debug(`function(json=${json}): this.scripts → ${this.scripts}`);
		const scene = await loader.parseAsync( json.scene );
		logger.debug(`function(json=${json}): scene → ${scene}`);

		this.backgroundType = json.backgroundType || 'Default';
		this.environmentType = json.environmentType || 'Default';

		this.setScene( scene );
		logger.debug(`function(json=${json}): this.backgroundType → ${this.backgroundType}`);

	},

	toJSON: function () {
	logger.debug('>>> Entering toJSON()');

		// scripts clean up

		var scene = this.scene;
		var scripts = this.scripts;

		for ( var key in scripts ) {

			var script = scripts[ key ];

			if ( script.length === 0 || scene.getObjectByProperty( 'uuid', key ) === undefined ) {

				delete scripts[ key ];

			}

		}

		return {

			metadata: {},
			project: {
				renderer: this.config.getKey( 'project/renderer/type' ),
				shadows: this.config.getKey( 'project/renderer/shadows' ),
				shadowType: this.config.getKey( 'project/renderer/shadowType' ),
				toneMapping: this.config.getKey( 'project/renderer/toneMapping' ),
				toneMappingExposure: this.config.getKey( 'project/renderer/toneMappingExposure' )
			},
			camera: this.viewportCamera.toJSON(),
			controls: this.controls.toJSON(),
			scene: this.scene.toJSON(),
			scripts: this.scripts,
			history: this.history.toJSON(),
			backgroundType: this.backgroundType,
			environmentType: this.environmentType

		};

	logger.debug('<<< Exiting toJSON()');
	},

	objectByUuid: function ( uuid ) {
	logger.debug(`>>> Entering objectByUuid(uuid=${uuid})`);

	logger.debug(`<<< Exiting objectByUuid(uuid=${uuid})`);
		return this.scene.getObjectByProperty( 'uuid', uuid, true );

	},

	execute: function ( cmd, optionalName ) {
	logger.debug(`>>> Entering execute(cmd=${cmd},optionalName=${optionalName})`);

		this.history.execute( cmd, optionalName );

	logger.debug(`<<< Exiting execute(cmd=${cmd},optionalName=${optionalName})`);
	},

	undo: function () {
	logger.debug('>>> Entering undo()');

		this.history.undo();

	logger.debug('<<< Exiting undo()');
	},

	redo: function () {
	logger.debug('>>> Entering redo()');

		this.history.redo();

	logger.debug('<<< Exiting redo()');
	},

	utils: {

		save: save,
		saveArrayBuffer: saveArrayBuffer,
		saveString: saveString,
		formatNumber: formatNumber

	}

};

const link = document.createElement( 'a' );

function save( blob, filename ) {
logger.debug(`>>> Entering save(blob=${blob},filename=${filename})`);

	if ( link.href ) {

		URL.revokeObjectURL( link.href );

	}

	link.href = URL.createObjectURL( blob );
	link.download = filename || 'data.json';
	link.dispatchEvent( new MouseEvent( 'click' ) );

logger.debug(`<<< Exiting save(blob=${blob},filename=${filename})`);
}

function saveArrayBuffer( buffer, filename ) {
logger.debug(`>>> Entering saveArrayBuffer(buffer=${buffer},filename=${filename})`);

	save( new Blob( [ buffer ], { type: 'application/octet-stream' } ), filename );

logger.debug(`<<< Exiting saveArrayBuffer(buffer=${buffer},filename=${filename})`);
}

function saveString( text, filename ) {
logger.debug(`>>> Entering saveString(text=${text},filename=${filename})`);

	save( new Blob( [ text ], { type: 'text/plain' } ), filename );

logger.debug(`<<< Exiting saveString(text=${text},filename=${filename})`);
}

function formatNumber( number ) {
logger.debug(`>>> Entering formatNumber(number=${number})`);

	logger.debug(`<<< Exiting formatNumber(number=${number})`);
	return new Intl.NumberFormat( 'en-us', { useGrouping: true } ).format( number );

}

export { Editor };
