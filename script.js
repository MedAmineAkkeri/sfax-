(function(){
    var script = {
 "start": "this.init()",
 "class": "Player",
 "id": "rootPlayer",
 "mobileMipmappingEnabled": false,
 "paddingLeft": 0,
 "scrollBarColor": "#000000",
 "paddingRight": 0,
 "scrollBarVisible": "rollOver",
 "scrollBarOpacity": 0.5,
 "children": [
  "this.MainViewer"
 ],
 "borderRadius": 0,
 "vrPolyfillScale": 1,
 "width": "100%",
 "borderSize": 0,
 "propagateClick": false,
 "minHeight": 20,
 "scripts": {
  "executeFunctionWhenChange": function(playList, index, endFunction, changeFunction){  var endObject = undefined; var changePlayListFunction = function(event){ if(event.data.previousSelectedIndex == index){ if(changeFunction) changeFunction.call(this); if(endFunction && endObject) endObject.unbind('end', endFunction, this); playList.unbind('change', changePlayListFunction, this); } }; if(endFunction){ var playListItem = playList.get('items')[index]; if(playListItem.get('class') == 'PanoramaPlayListItem'){ var camera = playListItem.get('camera'); if(camera != undefined) endObject = camera.get('initialSequence'); if(endObject == undefined) endObject = camera.get('idleSequence'); } else{ endObject = playListItem.get('media'); } if(endObject){ endObject.bind('end', endFunction, this); } } playList.bind('change', changePlayListFunction, this); },
  "getMediaFromPlayer": function(player){  switch(player.get('class')){ case 'PanoramaPlayer': return player.get('panorama') || player.get('video'); case 'VideoPlayer': case 'Video360Player': return player.get('video'); case 'PhotoAlbumPlayer': return player.get('photoAlbum'); case 'MapPlayer': return player.get('map'); } },
  "setEndToItemIndex": function(playList, fromIndex, toIndex){  var endFunction = function(){ if(playList.get('selectedIndex') == fromIndex) playList.set('selectedIndex', toIndex); }; this.executeFunctionWhenChange(playList, fromIndex, endFunction); },
  "setStartTimeVideo": function(video, time){  var items = this.getPlayListItems(video); var startTimeBackup = []; var restoreStartTimeFunc = function() { for(var i = 0; i<items.length; ++i){ var item = items[i]; item.set('startTime', startTimeBackup[i]); item.unbind('stop', restoreStartTimeFunc, this); } }; for(var i = 0; i<items.length; ++i) { var item = items[i]; var player = item.get('player'); if(player.get('video') == video && player.get('state') == 'playing') { player.seek(time); } else { startTimeBackup.push(item.get('startTime')); item.set('startTime', time); item.bind('stop', restoreStartTimeFunc, this); } } },
  "setOverlayBehaviour": function(overlay, media, action){  var executeFunc = function() { switch(action){ case 'triggerClick': this.triggerOverlay(overlay, 'click'); break; case 'stop': case 'play': case 'pause': overlay[action](); break; case 'togglePlayPause': case 'togglePlayStop': if(overlay.get('state') == 'playing') overlay[action == 'togglePlayPause' ? 'pause' : 'stop'](); else overlay.play(); break; } if(window.overlaysDispatched == undefined) window.overlaysDispatched = {}; var id = overlay.get('id'); window.overlaysDispatched[id] = true; setTimeout(function(){ delete window.overlaysDispatched[id]; }, 2000); }; if(window.overlaysDispatched != undefined && overlay.get('id') in window.overlaysDispatched) return; var playList = this.getPlayListWithMedia(media, true); if(playList != undefined){ var item = this.getPlayListItemByMedia(playList, media); if(playList.get('items').indexOf(item) != playList.get('selectedIndex')){ var beginFunc = function(e){ item.unbind('begin', beginFunc, this); executeFunc.call(this); }; item.bind('begin', beginFunc, this); return; } } executeFunc.call(this); },
  "setMainMediaByIndex": function(index){  var item = undefined; if(index >= 0 && index < this.mainPlayList.get('items').length){ this.mainPlayList.set('selectedIndex', index); item = this.mainPlayList.get('items')[index]; } return item; },
  "changePlayListWithSameSpot": function(playList, newIndex){  var currentIndex = playList.get('selectedIndex'); if (currentIndex >= 0 && newIndex >= 0 && currentIndex != newIndex) { var currentItem = playList.get('items')[currentIndex]; var newItem = playList.get('items')[newIndex]; var currentPlayer = currentItem.get('player'); var newPlayer = newItem.get('player'); if ((currentPlayer.get('class') == 'PanoramaPlayer' || currentPlayer.get('class') == 'Video360Player') && (newPlayer.get('class') == 'PanoramaPlayer' || newPlayer.get('class') == 'Video360Player')) { var newCamera = this.cloneCamera(newItem.get('camera')); this.setCameraSameSpotAsMedia(newCamera, currentItem.get('media')); this.startPanoramaWithCamera(newItem.get('media'), newCamera); } } },
  "getComponentByName": function(name){  var list = this.getByClassName('UIComponent'); for(var i = 0, count = list.length; i<count; ++i){ var component = list[i]; var data = component.get('data'); if(data != undefined && data.name == name){ return component; } } return undefined; },
  "loadFromCurrentMediaPlayList": function(playList, delta){  var currentIndex = playList.get('selectedIndex'); var totalItems = playList.get('items').length; var newIndex = (currentIndex + delta) % totalItems; while(newIndex < 0){ newIndex = totalItems + newIndex; }; if(currentIndex != newIndex){ playList.set('selectedIndex', newIndex); } },
  "getOverlays": function(media){  switch(media.get('class')){ case 'Panorama': var overlays = media.get('overlays').concat() || []; var frames = media.get('frames'); for(var j = 0; j<frames.length; ++j){ overlays = overlays.concat(frames[j].get('overlays') || []); } return overlays; case 'Video360': case 'Map': return media.get('overlays') || []; default: return []; } },
  "getCurrentPlayers": function(){  var players = this.getByClassName('PanoramaPlayer'); players = players.concat(this.getByClassName('VideoPlayer')); players = players.concat(this.getByClassName('Video360Player')); players = players.concat(this.getByClassName('PhotoAlbumPlayer')); return players; },
  "getGlobalAudio": function(audio){  var audios = window.currentGlobalAudios; if(audios != undefined && audio.get('id') in audios){ audio = audios[audio.get('id')]; } return audio; },
  "setMediaBehaviour": function(playList, index, mediaDispatcher){  var self = this; var stateChangeFunction = function(event){ if(event.data.state == 'stopped'){ dispose.call(this, true); } }; var onBeginFunction = function() { item.unbind('begin', onBeginFunction, self); var media = item.get('media'); if(media.get('class') != 'Panorama' || (media.get('camera') != undefined && media.get('camera').get('initialSequence') != undefined)){ player.bind('stateChange', stateChangeFunction, self); } }; var changeFunction = function(){ var index = playListDispatcher.get('selectedIndex'); if(index != -1){ indexDispatcher = index; dispose.call(this, false); } }; var disposeCallback = function(){ dispose.call(this, false); }; var dispose = function(forceDispose){ if(!playListDispatcher) return; var media = item.get('media'); if((media.get('class') == 'Video360' || media.get('class') == 'Video') && media.get('loop') == true && !forceDispose) return; playList.set('selectedIndex', -1); if(panoramaSequence && panoramaSequenceIndex != -1){ if(panoramaSequence) { if(panoramaSequenceIndex > 0 && panoramaSequence.get('movements')[panoramaSequenceIndex-1].get('class') == 'TargetPanoramaCameraMovement'){ var initialPosition = camera.get('initialPosition'); var oldYaw = initialPosition.get('yaw'); var oldPitch = initialPosition.get('pitch'); var oldHfov = initialPosition.get('hfov'); var previousMovement = panoramaSequence.get('movements')[panoramaSequenceIndex-1]; initialPosition.set('yaw', previousMovement.get('targetYaw')); initialPosition.set('pitch', previousMovement.get('targetPitch')); initialPosition.set('hfov', previousMovement.get('targetHfov')); var restoreInitialPositionFunction = function(event){ initialPosition.set('yaw', oldYaw); initialPosition.set('pitch', oldPitch); initialPosition.set('hfov', oldHfov); itemDispatcher.unbind('end', restoreInitialPositionFunction, this); }; itemDispatcher.bind('end', restoreInitialPositionFunction, this); } panoramaSequence.set('movementIndex', panoramaSequenceIndex); } } if(player){ item.unbind('begin', onBeginFunction, this); player.unbind('stateChange', stateChangeFunction, this); for(var i = 0; i<buttons.length; ++i) { buttons[i].unbind('click', disposeCallback, this); } } if(sameViewerArea){ var currentMedia = this.getMediaFromPlayer(player); if(currentMedia == undefined || currentMedia == item.get('media')){ playListDispatcher.set('selectedIndex', indexDispatcher); } if(playList != playListDispatcher) playListDispatcher.unbind('change', changeFunction, this); } else{ viewerArea.set('visible', viewerVisibility); } playListDispatcher = undefined; }; var mediaDispatcherByParam = mediaDispatcher != undefined; if(!mediaDispatcher){ var currentIndex = playList.get('selectedIndex'); var currentPlayer = (currentIndex != -1) ? playList.get('items')[playList.get('selectedIndex')].get('player') : this.getActivePlayerWithViewer(this.MainViewer); if(currentPlayer) { mediaDispatcher = this.getMediaFromPlayer(currentPlayer); } } var playListDispatcher = mediaDispatcher ? this.getPlayListWithMedia(mediaDispatcher, true) : undefined; if(!playListDispatcher){ playList.set('selectedIndex', index); return; } var indexDispatcher = playListDispatcher.get('selectedIndex'); if(playList.get('selectedIndex') == index || indexDispatcher == -1){ return; } var item = playList.get('items')[index]; var itemDispatcher = playListDispatcher.get('items')[indexDispatcher]; var player = item.get('player'); var viewerArea = player.get('viewerArea'); var viewerVisibility = viewerArea.get('visible'); var sameViewerArea = viewerArea == itemDispatcher.get('player').get('viewerArea'); if(sameViewerArea){ if(playList != playListDispatcher){ playListDispatcher.set('selectedIndex', -1); playListDispatcher.bind('change', changeFunction, this); } } else{ viewerArea.set('visible', true); } var panoramaSequenceIndex = -1; var panoramaSequence = undefined; var camera = itemDispatcher.get('camera'); if(camera){ panoramaSequence = camera.get('initialSequence'); if(panoramaSequence) { panoramaSequenceIndex = panoramaSequence.get('movementIndex'); } } playList.set('selectedIndex', index); var buttons = []; var addButtons = function(property){ var value = player.get(property); if(value == undefined) return; if(Array.isArray(value)) buttons = buttons.concat(value); else buttons.push(value); }; addButtons('buttonStop'); for(var i = 0; i<buttons.length; ++i) { buttons[i].bind('click', disposeCallback, this); } if(player != itemDispatcher.get('player') || !mediaDispatcherByParam){ item.bind('begin', onBeginFunction, self); } this.executeFunctionWhenChange(playList, index, disposeCallback); },
  "getPanoramaOverlayByName": function(panorama, name){  var overlays = this.getOverlays(panorama); for(var i = 0, count = overlays.length; i<count; ++i){ var overlay = overlays[i]; var data = overlay.get('data'); if(data != undefined && data.label == name){ return overlay; } } return undefined; },
  "setPanoramaCameraWithCurrentSpot": function(playListItem){  var currentPlayer = this.getActivePlayerWithViewer(this.MainViewer); if(currentPlayer == undefined){ return; } var playerClass = currentPlayer.get('class'); if(playerClass != 'PanoramaPlayer' && playerClass != 'Video360Player'){ return; } var fromMedia = currentPlayer.get('panorama'); if(fromMedia == undefined) { fromMedia = currentPlayer.get('video'); } var panorama = playListItem.get('media'); var newCamera = this.cloneCamera(playListItem.get('camera')); this.setCameraSameSpotAsMedia(newCamera, fromMedia); this.startPanoramaWithCamera(panorama, newCamera); },
  "historyGoBack": function(playList){  var history = this.get('data')['history'][playList.get('id')]; if(history != undefined) { history.back(); } },
  "getPixels": function(value){  var result = new RegExp('((\\+|\\-)?\\d+(\\.\\d*)?)(px|vw|vh|vmin|vmax)?', 'i').exec(value); if (result == undefined) { return 0; } var num = parseFloat(result[1]); var unit = result[4]; var vw = this.rootPlayer.get('actualWidth') / 100; var vh = this.rootPlayer.get('actualHeight') / 100; switch(unit) { case 'vw': return num * vw; case 'vh': return num * vh; case 'vmin': return num * Math.min(vw, vh); case 'vmax': return num * Math.max(vw, vh); default: return num; } },
  "getMediaWidth": function(media){  switch(media.get('class')){ case 'Video360': var res = media.get('video'); if(res instanceof Array){ var maxW=0; for(var i=0; i<res.length; i++){ var r = res[i]; if(r.get('width') > maxW) maxW = r.get('width'); } return maxW; }else{ return r.get('width') } default: return media.get('width'); } },
  "playGlobalAudio": function(audio, endCallback){  var endFunction = function(){ audio.unbind('end', endFunction, this); this.stopGlobalAudio(audio); if(endCallback) endCallback(); }; audio = this.getGlobalAudio(audio); var audios = window.currentGlobalAudios; if(!audios){ audios = window.currentGlobalAudios = {}; } audios[audio.get('id')] = audio; if(audio.get('state') == 'playing'){ return audio; } if(!audio.get('loop')){ audio.bind('end', endFunction, this); } audio.play(); return audio; },
  "init": function(){  if(!Object.hasOwnProperty('values')) { Object.values = function(o){ return Object.keys(o).map(function(e) { return o[e]; }); }; } var history = this.get('data')['history']; var playListChangeFunc = function(e){ var playList = e.source; var index = playList.get('selectedIndex'); if(index < 0) return; var id = playList.get('id'); if(!history.hasOwnProperty(id)) history[id] = new HistoryData(playList); history[id].add(index); }; var playLists = this.getByClassName('PlayList'); for(var i = 0, count = playLists.length; i<count; ++i) { var playList = playLists[i]; playList.bind('change', playListChangeFunc, this); } },
  "shareFacebook": function(url){  window.open('https://www.facebook.com/sharer/sharer.php?u=' + url, '_blank'); },
  "getCurrentPlayerWithMedia": function(media){  var playerClass = undefined; var mediaPropertyName = undefined; switch(media.get('class')) { case 'Panorama': case 'LivePanorama': case 'HDRPanorama': playerClass = 'PanoramaPlayer'; mediaPropertyName = 'panorama'; break; case 'Video360': playerClass = 'PanoramaPlayer'; mediaPropertyName = 'video'; break; case 'PhotoAlbum': playerClass = 'PhotoAlbumPlayer'; mediaPropertyName = 'photoAlbum'; break; case 'Map': playerClass = 'MapPlayer'; mediaPropertyName = 'map'; break; case 'Video': playerClass = 'VideoPlayer'; mediaPropertyName = 'video'; break; }; if(playerClass != undefined) { var players = this.getByClassName(playerClass); for(var i = 0; i<players.length; ++i){ var player = players[i]; if(player.get(mediaPropertyName) == media) { return player; } } } else { return undefined; } },
  "triggerOverlay": function(overlay, eventName){  if(overlay.get('areas') != undefined) { var areas = overlay.get('areas'); for(var i = 0; i<areas.length; ++i) { areas[i].trigger(eventName); } } else { overlay.trigger(eventName); } },
  "cloneCamera": function(camera){  var newCamera = this.rootPlayer.createInstance(camera.get('class')); newCamera.set('id', camera.get('id') + '_copy'); newCamera.set('idleSequence', camera.get('initialSequence')); return newCamera; },
  "pauseGlobalAudiosWhilePlayItem": function(playList, index, exclude){  var self = this; var item = playList.get('items')[index]; var media = item.get('media'); var player = item.get('player'); var caller = media.get('id'); var endFunc = function(){ if(playList.get('selectedIndex') != index) { if(hasState){ player.unbind('stateChange', stateChangeFunc, self); } self.resumeGlobalAudios(caller); } }; var stateChangeFunc = function(event){ var state = event.data.state; if(state == 'stopped'){ this.resumeGlobalAudios(caller); } else if(state == 'playing'){ this.pauseGlobalAudios(caller, exclude); } }; var mediaClass = media.get('class'); var hasState = mediaClass == 'Video360' || mediaClass == 'Video'; if(hasState){ player.bind('stateChange', stateChangeFunc, this); } this.pauseGlobalAudios(caller, exclude); this.executeFunctionWhenChange(playList, index, endFunc, endFunc); },
  "pauseGlobalAudio": function(audio){  var audios = window.currentGlobalAudios; if(audios){ audio = audios[audio.get('id')]; } if(audio.get('state') == 'playing') audio.pause(); },
  "getMediaHeight": function(media){  switch(media.get('class')){ case 'Video360': var res = media.get('video'); if(res instanceof Array){ var maxH=0; for(var i=0; i<res.length; i++){ var r = res[i]; if(r.get('height') > maxH) maxH = r.get('height'); } return maxH; }else{ return r.get('height') } default: return media.get('height'); } },
  "showPopupMedia": function(w, media, playList, popupMaxWidth, popupMaxHeight, autoCloseWhenFinished, stopAudios){  var self = this; var closeFunction = function(){ playList.set('selectedIndex', -1); self.MainViewer.set('toolTipEnabled', true); if(stopAudios) { self.resumeGlobalAudios(); } this.resumePlayers(playersPaused, !stopAudios); if(isVideo) { this.unbind('resize', resizeFunction, this); } w.unbind('close', closeFunction, this); }; var endFunction = function(){ w.hide(); }; var resizeFunction = function(){ var getWinValue = function(property){ return w.get(property) || 0; }; var parentWidth = self.get('actualWidth'); var parentHeight = self.get('actualHeight'); var mediaWidth = self.getMediaWidth(media); var mediaHeight = self.getMediaHeight(media); var popupMaxWidthNumber = parseFloat(popupMaxWidth) / 100; var popupMaxHeightNumber = parseFloat(popupMaxHeight) / 100; var windowWidth = popupMaxWidthNumber * parentWidth; var windowHeight = popupMaxHeightNumber * parentHeight; var footerHeight = getWinValue('footerHeight'); var headerHeight = getWinValue('headerHeight'); if(!headerHeight) { var closeButtonHeight = getWinValue('closeButtonIconHeight') + getWinValue('closeButtonPaddingTop') + getWinValue('closeButtonPaddingBottom'); var titleHeight = self.getPixels(getWinValue('titleFontSize')) + getWinValue('titlePaddingTop') + getWinValue('titlePaddingBottom'); headerHeight = closeButtonHeight > titleHeight ? closeButtonHeight : titleHeight; headerHeight += getWinValue('headerPaddingTop') + getWinValue('headerPaddingBottom'); } var contentWindowWidth = windowWidth - getWinValue('bodyPaddingLeft') - getWinValue('bodyPaddingRight') - getWinValue('paddingLeft') - getWinValue('paddingRight'); var contentWindowHeight = windowHeight - headerHeight - footerHeight - getWinValue('bodyPaddingTop') - getWinValue('bodyPaddingBottom') - getWinValue('paddingTop') - getWinValue('paddingBottom'); var parentAspectRatio = contentWindowWidth / contentWindowHeight; var mediaAspectRatio = mediaWidth / mediaHeight; if(parentAspectRatio > mediaAspectRatio) { windowWidth = contentWindowHeight * mediaAspectRatio + getWinValue('bodyPaddingLeft') + getWinValue('bodyPaddingRight') + getWinValue('paddingLeft') + getWinValue('paddingRight'); } else { windowHeight = contentWindowWidth / mediaAspectRatio + headerHeight + footerHeight + getWinValue('bodyPaddingTop') + getWinValue('bodyPaddingBottom') + getWinValue('paddingTop') + getWinValue('paddingBottom'); } if(windowWidth > parentWidth * popupMaxWidthNumber) { windowWidth = parentWidth * popupMaxWidthNumber; } if(windowHeight > parentHeight * popupMaxHeightNumber) { windowHeight = parentHeight * popupMaxHeightNumber; } w.set('width', windowWidth); w.set('height', windowHeight); w.set('x', (parentWidth - getWinValue('actualWidth')) * 0.5); w.set('y', (parentHeight - getWinValue('actualHeight')) * 0.5); }; if(autoCloseWhenFinished){ this.executeFunctionWhenChange(playList, 0, endFunction); } var mediaClass = media.get('class'); var isVideo = mediaClass == 'Video' || mediaClass == 'Video360'; playList.set('selectedIndex', 0); if(isVideo){ this.bind('resize', resizeFunction, this); resizeFunction(); playList.get('items')[0].get('player').play(); } else { w.set('width', popupMaxWidth); w.set('height', popupMaxHeight); } this.MainViewer.set('toolTipEnabled', false); if(stopAudios) { this.pauseGlobalAudios(); } var playersPaused = this.pauseCurrentPlayers(!stopAudios); w.bind('close', closeFunction, this); w.show(this, true); },
  "showPopupPanoramaOverlay": function(popupPanoramaOverlay, closeButtonProperties, imageHD, toggleImage, toggleImageHD, autoCloseMilliSeconds, audio, stopBackgroundAudio){  var self = this; this.MainViewer.set('toolTipEnabled', false); var cardboardEnabled = this.isCardboardViewMode(); if(!cardboardEnabled) { var zoomImage = this.zoomImagePopupPanorama; var showDuration = popupPanoramaOverlay.get('showDuration'); var hideDuration = popupPanoramaOverlay.get('hideDuration'); var playersPaused = this.pauseCurrentPlayers(audio == null || !stopBackgroundAudio); var popupMaxWidthBackup = popupPanoramaOverlay.get('popupMaxWidth'); var popupMaxHeightBackup = popupPanoramaOverlay.get('popupMaxHeight'); var showEndFunction = function() { var loadedFunction = function(){ if(!self.isCardboardViewMode()) popupPanoramaOverlay.set('visible', false); }; popupPanoramaOverlay.unbind('showEnd', showEndFunction, self); popupPanoramaOverlay.set('showDuration', 1); popupPanoramaOverlay.set('hideDuration', 1); self.showPopupImage(imageHD, toggleImageHD, popupPanoramaOverlay.get('popupMaxWidth'), popupPanoramaOverlay.get('popupMaxHeight'), null, null, closeButtonProperties, autoCloseMilliSeconds, audio, stopBackgroundAudio, loadedFunction, hideFunction); }; var hideFunction = function() { var restoreShowDurationFunction = function(){ popupPanoramaOverlay.unbind('showEnd', restoreShowDurationFunction, self); popupPanoramaOverlay.set('visible', false); popupPanoramaOverlay.set('showDuration', showDuration); popupPanoramaOverlay.set('popupMaxWidth', popupMaxWidthBackup); popupPanoramaOverlay.set('popupMaxHeight', popupMaxHeightBackup); }; self.resumePlayers(playersPaused, audio == null || !stopBackgroundAudio); var currentWidth = zoomImage.get('imageWidth'); var currentHeight = zoomImage.get('imageHeight'); popupPanoramaOverlay.bind('showEnd', restoreShowDurationFunction, self, true); popupPanoramaOverlay.set('showDuration', 1); popupPanoramaOverlay.set('hideDuration', hideDuration); popupPanoramaOverlay.set('popupMaxWidth', currentWidth); popupPanoramaOverlay.set('popupMaxHeight', currentHeight); if(popupPanoramaOverlay.get('visible')) restoreShowDurationFunction(); else popupPanoramaOverlay.set('visible', true); self.MainViewer.set('toolTipEnabled', true); }; if(!imageHD){ imageHD = popupPanoramaOverlay.get('image'); } if(!toggleImageHD && toggleImage){ toggleImageHD = toggleImage; } popupPanoramaOverlay.bind('showEnd', showEndFunction, this, true); } else { var hideEndFunction = function() { self.resumePlayers(playersPaused, audio == null || stopBackgroundAudio); if(audio){ if(stopBackgroundAudio){ self.resumeGlobalAudios(); } self.stopGlobalAudio(audio); } popupPanoramaOverlay.unbind('hideEnd', hideEndFunction, self); self.MainViewer.set('toolTipEnabled', true); }; var playersPaused = this.pauseCurrentPlayers(audio == null || !stopBackgroundAudio); if(audio){ if(stopBackgroundAudio){ this.pauseGlobalAudios(); } this.playGlobalAudio(audio); } popupPanoramaOverlay.bind('hideEnd', hideEndFunction, this, true); } popupPanoramaOverlay.set('visible', true); },
  "historyGoForward": function(playList){  var history = this.get('data')['history'][playList.get('id')]; if(history != undefined) { history.forward(); } },
  "pauseGlobalAudios": function(caller, exclude){  if (window.pauseGlobalAudiosState == undefined) window.pauseGlobalAudiosState = {}; if (window.pauseGlobalAudiosList == undefined) window.pauseGlobalAudiosList = []; if (caller in window.pauseGlobalAudiosState) { return; } var audios = this.getByClassName('Audio').concat(this.getByClassName('VideoPanoramaOverlay')); if (window.currentGlobalAudios != undefined) audios = audios.concat(Object.values(window.currentGlobalAudios)); var audiosPaused = []; var values = Object.values(window.pauseGlobalAudiosState); for (var i = 0, count = values.length; i<count; ++i) { var objAudios = values[i]; for (var j = 0; j<objAudios.length; ++j) { var a = objAudios[j]; if(audiosPaused.indexOf(a) == -1) audiosPaused.push(a); } } window.pauseGlobalAudiosState[caller] = audiosPaused; for (var i = 0, count = audios.length; i < count; ++i) { var a = audios[i]; if (a.get('state') == 'playing' && (exclude == undefined || exclude.indexOf(a) == -1)) { a.pause(); audiosPaused.push(a); } } },
  "setPanoramaCameraWithSpot": function(playListItem, yaw, pitch){  var panorama = playListItem.get('media'); var newCamera = this.cloneCamera(playListItem.get('camera')); var initialPosition = newCamera.get('initialPosition'); initialPosition.set('yaw', yaw); initialPosition.set('pitch', pitch); this.startPanoramaWithCamera(panorama, newCamera); },
  "keepComponentVisibility": function(component, keep){  var key = 'keepVisibility_' + component.get('id'); var value = this.getKey(key); if(value == undefined && keep) { this.registerKey(key, keep); } else if(value != undefined && !keep) { this.unregisterKey(key); } },
  "updateMediaLabelFromPlayList": function(playList, htmlText, playListItemStopToDispose){  var changeFunction = function(){ var index = playList.get('selectedIndex'); if(index >= 0){ var beginFunction = function(){ playListItem.unbind('begin', beginFunction); setMediaLabel(index); }; var setMediaLabel = function(index){ var media = playListItem.get('media'); var text = media.get('data'); if(!text) text = media.get('label'); setHtml(text); }; var setHtml = function(text){ if(text !== undefined) { htmlText.set('html', '<div style=\"text-align:left\"><SPAN STYLE=\"color:#FFFFFF;font-size:12px;font-family:Verdana\"><span color=\"white\" font-family=\"Verdana\" font-size=\"12px\">' + text + '</SPAN></div>'); } else { htmlText.set('html', ''); } }; var playListItem = playList.get('items')[index]; if(htmlText.get('html')){ setHtml('Loading...'); playListItem.bind('begin', beginFunction); } else{ setMediaLabel(index); } } }; var disposeFunction = function(){ htmlText.set('html', undefined); playList.unbind('change', changeFunction, this); playListItemStopToDispose.unbind('stop', disposeFunction, this); }; if(playListItemStopToDispose){ playListItemStopToDispose.bind('stop', disposeFunction, this); } playList.bind('change', changeFunction, this); changeFunction(); },
  "getPlayListItems": function(media, player){  var itemClass = (function() { switch(media.get('class')) { case 'Panorama': case 'LivePanorama': case 'HDRPanorama': return 'PanoramaPlayListItem'; case 'Video360': return 'Video360PlayListItem'; case 'PhotoAlbum': return 'PhotoAlbumPlayListItem'; case 'Map': return 'MapPlayListItem'; case 'Video': return 'VideoPlayListItem'; } })(); if (itemClass != undefined) { var items = this.getByClassName(itemClass); for (var i = items.length-1; i>=0; --i) { var item = items[i]; if(item.get('media') != media || (player != undefined && item.get('player') != player)) { items.splice(i, 1); } } return items; } else { return []; } },
  "registerKey": function(key, value){  window[key] = value; },
  "autotriggerAtStart": function(playList, callback, once){  var onChange = function(event){ callback(); if(once == true) playList.unbind('change', onChange, this); }; playList.bind('change', onChange, this); },
  "visibleComponentsIfPlayerFlagEnabled": function(components, playerFlag){  var enabled = this.get(playerFlag); for(var i in components){ components[i].set('visible', enabled); } },
  "setComponentVisibility": function(component, visible, applyAt, effect, propertyEffect, ignoreClearTimeout){  var keepVisibility = this.getKey('keepVisibility_' + component.get('id')); if(keepVisibility) return; this.unregisterKey('visibility_'+component.get('id')); var changeVisibility = function(){ if(effect && propertyEffect){ component.set(propertyEffect, effect); } component.set('visible', visible); if(component.get('class') == 'ViewerArea'){ try{ if(visible) component.restart(); else if(component.get('playbackState') == 'playing') component.pause(); } catch(e){}; } }; var effectTimeoutName = 'effectTimeout_'+component.get('id'); if(!ignoreClearTimeout && window.hasOwnProperty(effectTimeoutName)){ var effectTimeout = window[effectTimeoutName]; if(effectTimeout instanceof Array){ for(var i=0; i<effectTimeout.length; i++){ clearTimeout(effectTimeout[i]) } }else{ clearTimeout(effectTimeout); } delete window[effectTimeoutName]; } else if(visible == component.get('visible') && !ignoreClearTimeout) return; if(applyAt && applyAt > 0){ var effectTimeout = setTimeout(function(){ if(window[effectTimeoutName] instanceof Array) { var arrayTimeoutVal = window[effectTimeoutName]; var index = arrayTimeoutVal.indexOf(effectTimeout); arrayTimeoutVal.splice(index, 1); if(arrayTimeoutVal.length == 0){ delete window[effectTimeoutName]; } }else{ delete window[effectTimeoutName]; } changeVisibility(); }, applyAt); if(window.hasOwnProperty(effectTimeoutName)){ window[effectTimeoutName] = [window[effectTimeoutName], effectTimeout]; }else{ window[effectTimeoutName] = effectTimeout; } } else{ changeVisibility(); } },
  "pauseCurrentPlayers": function(onlyPauseCameraIfPanorama){  var players = this.getCurrentPlayers(); var i = players.length; while(i-- > 0){ var player = players[i]; if(player.get('state') == 'playing') { if(onlyPauseCameraIfPanorama && player.get('class') == 'PanoramaPlayer' && typeof player.get('video') === 'undefined'){ player.pauseCamera(); } else { player.pause(); } } else { players.splice(i, 1); } } return players; },
  "startPanoramaWithCamera": function(media, camera){  if(window.currentPanoramasWithCameraChanged != undefined && window.currentPanoramasWithCameraChanged.indexOf(media) != -1){ return; } var playLists = this.getByClassName('PlayList'); if(playLists.length == 0) return; var restoreItems = []; for(var i = 0, count = playLists.length; i<count; ++i){ var playList = playLists[i]; var items = playList.get('items'); for(var j = 0, countJ = items.length; j<countJ; ++j){ var item = items[j]; if(item.get('media') == media && (item.get('class') == 'PanoramaPlayListItem' || item.get('class') == 'Video360PlayListItem')){ restoreItems.push({camera: item.get('camera'), item: item}); item.set('camera', camera); } } } if(restoreItems.length > 0) { if(window.currentPanoramasWithCameraChanged == undefined) { window.currentPanoramasWithCameraChanged = [media]; } else { window.currentPanoramasWithCameraChanged.push(media); } var restoreCameraOnStop = function(){ var index = window.currentPanoramasWithCameraChanged.indexOf(media); if(index != -1) { window.currentPanoramasWithCameraChanged.splice(index, 1); } for (var i = 0; i < restoreItems.length; i++) { restoreItems[i].item.set('camera', restoreItems[i].camera); restoreItems[i].item.unbind('stop', restoreCameraOnStop, this); } }; for (var i = 0; i < restoreItems.length; i++) { restoreItems[i].item.bind('stop', restoreCameraOnStop, this); } } },
  "setStartTimeVideoSync": function(video, player){  this.setStartTimeVideo(video, player.get('currentTime')); },
  "getPlayListItemByMedia": function(playList, media){  var items = playList.get('items'); for(var j = 0, countJ = items.length; j<countJ; ++j){ var item = items[j]; if(item.get('media') == media) return item; } return undefined; },
  "showWindow": function(w, autoCloseMilliSeconds, containsAudio){  if(w.get('visible') == true){ return; } var closeFunction = function(){ clearAutoClose(); this.resumePlayers(playersPaused, !containsAudio); w.unbind('close', closeFunction, this); }; var clearAutoClose = function(){ w.unbind('click', clearAutoClose, this); if(timeoutID != undefined){ clearTimeout(timeoutID); } }; var timeoutID = undefined; if(autoCloseMilliSeconds){ var autoCloseFunction = function(){ w.hide(); }; w.bind('click', clearAutoClose, this); timeoutID = setTimeout(autoCloseFunction, autoCloseMilliSeconds); } var playersPaused = this.pauseCurrentPlayers(!containsAudio); w.bind('close', closeFunction, this); w.show(this, true); },
  "playGlobalAudioWhilePlay": function(playList, index, audio, endCallback){  var changeFunction = function(event){ if(event.data.previousSelectedIndex == index){ this.stopGlobalAudio(audio); if(isPanorama) { var media = playListItem.get('media'); var audios = media.get('audios'); audios.splice(audios.indexOf(audio), 1); media.set('audios', audios); } playList.unbind('change', changeFunction, this); if(endCallback) endCallback(); } }; var audios = window.currentGlobalAudios; if(audios && audio.get('id') in audios){ audio = audios[audio.get('id')]; if(audio.get('state') != 'playing'){ audio.play(); } return audio; } playList.bind('change', changeFunction, this); var playListItem = playList.get('items')[index]; var isPanorama = playListItem.get('class') == 'PanoramaPlayListItem'; if(isPanorama) { var media = playListItem.get('media'); var audios = (media.get('audios') || []).slice(); if(audio.get('class') == 'MediaAudio') { var panoramaAudio = this.rootPlayer.createInstance('PanoramaAudio'); panoramaAudio.set('autoplay', false); panoramaAudio.set('audio', audio.get('audio')); panoramaAudio.set('loop', audio.get('loop')); panoramaAudio.set('id', audio.get('id')); var stateChangeFunctions = audio.getBindings('stateChange'); for(var i = 0; i<stateChangeFunctions.length; ++i){ var f = stateChangeFunctions[i]; if(typeof f == 'string') f = new Function('event', f); panoramaAudio.bind('stateChange', f, this); } audio = panoramaAudio; } audios.push(audio); media.set('audios', audios); } return this.playGlobalAudio(audio, endCallback); },
  "setCameraSameSpotAsMedia": function(camera, media){  var player = this.getCurrentPlayerWithMedia(media); if(player != undefined) { var position = camera.get('initialPosition'); position.set('yaw', player.get('yaw')); position.set('pitch', player.get('pitch')); position.set('hfov', player.get('hfov')); } },
  "stopAndGoCamera": function(camera, ms){  var sequence = camera.get('initialSequence'); sequence.pause(); var timeoutFunction = function(){ sequence.play(); }; setTimeout(timeoutFunction, ms); },
  "loopAlbum": function(playList, index){  var playListItem = playList.get('items')[index]; var player = playListItem.get('player'); var loopFunction = function(){ player.play(); }; this.executeFunctionWhenChange(playList, index, loopFunction); },
  "getPlayListWithMedia": function(media, onlySelected){  var playLists = this.getByClassName('PlayList'); for(var i = 0, count = playLists.length; i<count; ++i){ var playList = playLists[i]; if(onlySelected && playList.get('selectedIndex') == -1) continue; if(this.getPlayListItemByMedia(playList, media) != undefined) return playList; } return undefined; },
  "showPopupPanoramaVideoOverlay": function(popupPanoramaOverlay, closeButtonProperties, stopAudios){  var self = this; var showEndFunction = function() { popupPanoramaOverlay.unbind('showEnd', showEndFunction); closeButton.bind('click', hideFunction, this); setCloseButtonPosition(); closeButton.set('visible', true); }; var endFunction = function() { if(!popupPanoramaOverlay.get('loop')) hideFunction(); }; var hideFunction = function() { self.MainViewer.set('toolTipEnabled', true); popupPanoramaOverlay.set('visible', false); closeButton.set('visible', false); closeButton.unbind('click', hideFunction, self); popupPanoramaOverlay.unbind('end', endFunction, self); popupPanoramaOverlay.unbind('hideEnd', hideFunction, self, true); self.resumePlayers(playersPaused, true); if(stopAudios) { self.resumeGlobalAudios(); } }; var setCloseButtonPosition = function() { var right = 10; var top = 10; closeButton.set('right', right); closeButton.set('top', top); }; this.MainViewer.set('toolTipEnabled', false); var closeButton = this.closeButtonPopupPanorama; if(closeButtonProperties){ for(var key in closeButtonProperties){ closeButton.set(key, closeButtonProperties[key]); } } var playersPaused = this.pauseCurrentPlayers(true); if(stopAudios) { this.pauseGlobalAudios(); } popupPanoramaOverlay.bind('end', endFunction, this, true); popupPanoramaOverlay.bind('showEnd', showEndFunction, this, true); popupPanoramaOverlay.bind('hideEnd', hideFunction, this, true); popupPanoramaOverlay.set('visible', true); },
  "shareWhatsapp": function(url){  window.open('https://api.whatsapp.com/send/?text=' + encodeURIComponent(url), '_blank'); },
  "playAudioList": function(audios){  if(audios.length == 0) return; var currentAudioCount = -1; var currentAudio; var playGlobalAudioFunction = this.playGlobalAudio; var playNext = function(){ if(++currentAudioCount >= audios.length) currentAudioCount = 0; currentAudio = audios[currentAudioCount]; playGlobalAudioFunction(currentAudio, playNext); }; playNext(); },
  "updateVideoCues": function(playList, index){  var playListItem = playList.get('items')[index]; var video = playListItem.get('media'); if(video.get('cues').length == 0) return; var player = playListItem.get('player'); var cues = []; var changeFunction = function(){ if(playList.get('selectedIndex') != index){ video.unbind('cueChange', cueChangeFunction, this); playList.unbind('change', changeFunction, this); } }; var cueChangeFunction = function(event){ var activeCues = event.data.activeCues; for(var i = 0, count = cues.length; i<count; ++i){ var cue = cues[i]; if(activeCues.indexOf(cue) == -1 && (cue.get('startTime') > player.get('currentTime') || cue.get('endTime') < player.get('currentTime')+0.5)){ cue.trigger('end'); } } cues = activeCues; }; video.bind('cueChange', cueChangeFunction, this); playList.bind('change', changeFunction, this); },
  "resumePlayers": function(players, onlyResumeCameraIfPanorama){  for(var i = 0; i<players.length; ++i){ var player = players[i]; if(onlyResumeCameraIfPanorama && player.get('class') == 'PanoramaPlayer' && typeof player.get('video') === 'undefined'){ player.resumeCamera(); } else{ player.play(); } } },
  "existsKey": function(key){  return key in window; },
  "showPopupImage": function(image, toggleImage, customWidth, customHeight, showEffect, hideEffect, closeButtonProperties, autoCloseMilliSeconds, audio, stopBackgroundAudio, loadedCallback, hideCallback){  var self = this; var closed = false; var playerClickFunction = function() { zoomImage.unbind('loaded', loadedFunction, self); hideFunction(); }; var clearAutoClose = function(){ zoomImage.unbind('click', clearAutoClose, this); if(timeoutID != undefined){ clearTimeout(timeoutID); } }; var resizeFunction = function(){ setTimeout(setCloseButtonPosition, 0); }; var loadedFunction = function(){ self.unbind('click', playerClickFunction, self); veil.set('visible', true); setCloseButtonPosition(); closeButton.set('visible', true); zoomImage.unbind('loaded', loadedFunction, this); zoomImage.bind('userInteractionStart', userInteractionStartFunction, this); zoomImage.bind('userInteractionEnd', userInteractionEndFunction, this); zoomImage.bind('resize', resizeFunction, this); timeoutID = setTimeout(timeoutFunction, 200); }; var timeoutFunction = function(){ timeoutID = undefined; if(autoCloseMilliSeconds){ var autoCloseFunction = function(){ hideFunction(); }; zoomImage.bind('click', clearAutoClose, this); timeoutID = setTimeout(autoCloseFunction, autoCloseMilliSeconds); } zoomImage.bind('backgroundClick', hideFunction, this); if(toggleImage) { zoomImage.bind('click', toggleFunction, this); zoomImage.set('imageCursor', 'hand'); } closeButton.bind('click', hideFunction, this); if(loadedCallback) loadedCallback(); }; var hideFunction = function() { self.MainViewer.set('toolTipEnabled', true); closed = true; if(timeoutID) clearTimeout(timeoutID); if (timeoutUserInteractionID) clearTimeout(timeoutUserInteractionID); if(autoCloseMilliSeconds) clearAutoClose(); if(hideCallback) hideCallback(); zoomImage.set('visible', false); if(hideEffect && hideEffect.get('duration') > 0){ hideEffect.bind('end', endEffectFunction, this); } else{ zoomImage.set('image', null); } closeButton.set('visible', false); veil.set('visible', false); self.unbind('click', playerClickFunction, self); zoomImage.unbind('backgroundClick', hideFunction, this); zoomImage.unbind('userInteractionStart', userInteractionStartFunction, this); zoomImage.unbind('userInteractionEnd', userInteractionEndFunction, this, true); zoomImage.unbind('resize', resizeFunction, this); if(toggleImage) { zoomImage.unbind('click', toggleFunction, this); zoomImage.set('cursor', 'default'); } closeButton.unbind('click', hideFunction, this); self.resumePlayers(playersPaused, audio == null || stopBackgroundAudio); if(audio){ if(stopBackgroundAudio){ self.resumeGlobalAudios(); } self.stopGlobalAudio(audio); } }; var endEffectFunction = function() { zoomImage.set('image', null); hideEffect.unbind('end', endEffectFunction, this); }; var toggleFunction = function() { zoomImage.set('image', isToggleVisible() ? image : toggleImage); }; var isToggleVisible = function() { return zoomImage.get('image') == toggleImage; }; var setCloseButtonPosition = function() { var right = zoomImage.get('actualWidth') - zoomImage.get('imageLeft') - zoomImage.get('imageWidth') + 10; var top = zoomImage.get('imageTop') + 10; if(right < 10) right = 10; if(top < 10) top = 10; closeButton.set('right', right); closeButton.set('top', top); }; var userInteractionStartFunction = function() { if(timeoutUserInteractionID){ clearTimeout(timeoutUserInteractionID); timeoutUserInteractionID = undefined; } else{ closeButton.set('visible', false); } }; var userInteractionEndFunction = function() { if(!closed){ timeoutUserInteractionID = setTimeout(userInteractionTimeoutFunction, 300); } }; var userInteractionTimeoutFunction = function() { timeoutUserInteractionID = undefined; closeButton.set('visible', true); setCloseButtonPosition(); }; this.MainViewer.set('toolTipEnabled', false); var veil = this.veilPopupPanorama; var zoomImage = this.zoomImagePopupPanorama; var closeButton = this.closeButtonPopupPanorama; if(closeButtonProperties){ for(var key in closeButtonProperties){ closeButton.set(key, closeButtonProperties[key]); } } var playersPaused = this.pauseCurrentPlayers(audio == null || !stopBackgroundAudio); if(audio){ if(stopBackgroundAudio){ this.pauseGlobalAudios(); } this.playGlobalAudio(audio); } var timeoutID = undefined; var timeoutUserInteractionID = undefined; zoomImage.bind('loaded', loadedFunction, this); setTimeout(function(){ self.bind('click', playerClickFunction, self, false); }, 0); zoomImage.set('image', image); zoomImage.set('customWidth', customWidth); zoomImage.set('customHeight', customHeight); zoomImage.set('showEffect', showEffect); zoomImage.set('hideEffect', hideEffect); zoomImage.set('visible', true); return zoomImage; },
  "setMapLocation": function(panoramaPlayListItem, mapPlayer){  var resetFunction = function(){ panoramaPlayListItem.unbind('stop', resetFunction, this); player.set('mapPlayer', null); }; panoramaPlayListItem.bind('stop', resetFunction, this); var player = panoramaPlayListItem.get('player'); player.set('mapPlayer', mapPlayer); },
  "resumeGlobalAudios": function(caller){  if (window.pauseGlobalAudiosState == undefined || !(caller in window.pauseGlobalAudiosState)) return; var audiosPaused = window.pauseGlobalAudiosState[caller]; delete window.pauseGlobalAudiosState[caller]; var values = Object.values(window.pauseGlobalAudiosState); for (var i = 0, count = values.length; i<count; ++i) { var objAudios = values[i]; for (var j = audiosPaused.length-1; j>=0; --j) { var a = audiosPaused[j]; if(objAudios.indexOf(a) != -1) audiosPaused.splice(j, 1); } } for (var i = 0, count = audiosPaused.length; i<count; ++i) { var a = audiosPaused[i]; if (a.get('state') == 'paused') a.play(); } },
  "stopGlobalAudio": function(audio){  var audios = window.currentGlobalAudios; if(audios){ audio = audios[audio.get('id')]; if(audio){ delete audios[audio.get('id')]; if(Object.keys(audios).length == 0){ window.currentGlobalAudios = undefined; } } } if(audio) audio.stop(); },
  "shareTwitter": function(url){  window.open('https://twitter.com/intent/tweet?source=webclient&url=' + url, '_blank'); },
  "fixTogglePlayPauseButton": function(player){  var state = player.get('state'); var buttons = player.get('buttonPlayPause'); if(typeof buttons !== 'undefined' && player.get('state') == 'playing'){ if(!Array.isArray(buttons)) buttons = [buttons]; for(var i = 0; i<buttons.length; ++i) buttons[i].set('pressed', true); } },
  "initGA": function(){  var sendFunc = function(category, event, label) { ga('send', 'event', category, event, label); }; var media = this.getByClassName('Panorama'); media = media.concat(this.getByClassName('Video360')); media = media.concat(this.getByClassName('Map')); for(var i = 0, countI = media.length; i<countI; ++i){ var m = media[i]; var mediaLabel = m.get('label'); var overlays = this.getOverlays(m); for(var j = 0, countJ = overlays.length; j<countJ; ++j){ var overlay = overlays[j]; var overlayLabel = overlay.get('data') != undefined ? mediaLabel + ' - ' + overlay.get('data')['label'] : mediaLabel; switch(overlay.get('class')) { case 'HotspotPanoramaOverlay': case 'HotspotMapOverlay': var areas = overlay.get('areas'); for (var z = 0; z<areas.length; ++z) { areas[z].bind('click', sendFunc.bind(this, 'Hotspot', 'click', overlayLabel), this); } break; case 'CeilingCapPanoramaOverlay': case 'TripodCapPanoramaOverlay': overlay.bind('click', sendFunc.bind(this, 'Cap', 'click', overlayLabel), this); break; } } } var components = this.getByClassName('Button'); components = components.concat(this.getByClassName('IconButton')); for(var i = 0, countI = components.length; i<countI; ++i){ var c = components[i]; var componentLabel = c.get('data')['name']; c.bind('click', sendFunc.bind(this, 'Skin', 'click', componentLabel), this); } var items = this.getByClassName('PlayListItem'); var media2Item = {}; for(var i = 0, countI = items.length; i<countI; ++i) { var item = items[i]; var media = item.get('media'); if(!(media.get('id') in media2Item)) { item.bind('begin', sendFunc.bind(this, 'Media', 'play', media.get('label')), this); media2Item[media.get('id')] = item; } } },
  "showComponentsWhileMouseOver": function(parentComponent, components, durationVisibleWhileOut){  var setVisibility = function(visible){ for(var i = 0, length = components.length; i<length; i++){ var component = components[i]; if(component.get('class') == 'HTMLText' && (component.get('html') == '' || component.get('html') == undefined)) { continue; } component.set('visible', visible); } }; if (this.rootPlayer.get('touchDevice') == true){ setVisibility(true); } else { var timeoutID = -1; var rollOverFunction = function(){ setVisibility(true); if(timeoutID >= 0) clearTimeout(timeoutID); parentComponent.unbind('rollOver', rollOverFunction, this); parentComponent.bind('rollOut', rollOutFunction, this); }; var rollOutFunction = function(){ var timeoutFunction = function(){ setVisibility(false); parentComponent.unbind('rollOver', rollOverFunction, this); }; parentComponent.unbind('rollOut', rollOutFunction, this); parentComponent.bind('rollOver', rollOverFunction, this); timeoutID = setTimeout(timeoutFunction, durationVisibleWhileOut); }; parentComponent.bind('rollOver', rollOverFunction, this); } },
  "getMediaByName": function(name){  var list = this.getByClassName('Media'); for(var i = 0, count = list.length; i<count; ++i){ var media = list[i]; if((media.get('class') == 'Audio' && media.get('data').label == name) || media.get('label') == name){ return media; } } return undefined; },
  "syncPlaylists": function(playLists){  var changeToMedia = function(media, playListDispatched){ for(var i = 0, count = playLists.length; i<count; ++i){ var playList = playLists[i]; if(playList != playListDispatched){ var items = playList.get('items'); for(var j = 0, countJ = items.length; j<countJ; ++j){ if(items[j].get('media') == media){ if(playList.get('selectedIndex') != j){ playList.set('selectedIndex', j); } break; } } } } }; var changeFunction = function(event){ var playListDispatched = event.source; var selectedIndex = playListDispatched.get('selectedIndex'); if(selectedIndex < 0) return; var media = playListDispatched.get('items')[selectedIndex].get('media'); changeToMedia(media, playListDispatched); }; var mapPlayerChangeFunction = function(event){ var panoramaMapLocation = event.source.get('panoramaMapLocation'); if(panoramaMapLocation){ var map = panoramaMapLocation.get('map'); changeToMedia(map); } }; for(var i = 0, count = playLists.length; i<count; ++i){ playLists[i].bind('change', changeFunction, this); } var mapPlayers = this.getByClassName('MapPlayer'); for(var i = 0, count = mapPlayers.length; i<count; ++i){ mapPlayers[i].bind('panoramaMapLocation_change', mapPlayerChangeFunction, this); } },
  "unregisterKey": function(key){  delete window[key]; },
  "getActivePlayerWithViewer": function(viewerArea){  var players = this.getByClassName('PanoramaPlayer'); players = players.concat(this.getByClassName('VideoPlayer')); players = players.concat(this.getByClassName('Video360Player')); players = players.concat(this.getByClassName('PhotoAlbumPlayer')); players = players.concat(this.getByClassName('MapPlayer')); var i = players.length; while(i-- > 0){ var player = players[i]; if(player.get('viewerArea') == viewerArea) { var playerClass = player.get('class'); if(playerClass == 'PanoramaPlayer' && (player.get('panorama') != undefined || player.get('video') != undefined)) return player; else if((playerClass == 'VideoPlayer' || playerClass == 'Video360Player') && player.get('video') != undefined) return player; else if(playerClass == 'PhotoAlbumPlayer' && player.get('photoAlbum') != undefined) return player; else if(playerClass == 'MapPlayer' && player.get('map') != undefined) return player; } } return undefined; },
  "setMainMediaByName": function(name){  var items = this.mainPlayList.get('items'); for(var i = 0; i<items.length; ++i){ var item = items[i]; if(item.get('media').get('label') == name) { this.mainPlayList.set('selectedIndex', i); return item; } } },
  "isCardboardViewMode": function(){  var players = this.getByClassName('PanoramaPlayer'); return players.length > 0 && players[0].get('viewMode') == 'cardboard'; },
  "changeBackgroundWhilePlay": function(playList, index, color){  var stopFunction = function(event){ playListItem.unbind('stop', stopFunction, this); if((color == viewerArea.get('backgroundColor')) && (colorRatios == viewerArea.get('backgroundColorRatios'))){ viewerArea.set('backgroundColor', backgroundColorBackup); viewerArea.set('backgroundColorRatios', backgroundColorRatiosBackup); } }; var playListItem = playList.get('items')[index]; var player = playListItem.get('player'); var viewerArea = player.get('viewerArea'); var backgroundColorBackup = viewerArea.get('backgroundColor'); var backgroundColorRatiosBackup = viewerArea.get('backgroundColorRatios'); var colorRatios = [0]; if((color != backgroundColorBackup) || (colorRatios != backgroundColorRatiosBackup)){ viewerArea.set('backgroundColor', color); viewerArea.set('backgroundColorRatios', colorRatios); playListItem.bind('stop', stopFunction, this); } },
  "openLink": function(url, name){  if(url == location.href) { return; } var isElectron = (window && window.process && window.process.versions && window.process.versions['electron']) || (navigator && navigator.userAgent && navigator.userAgent.indexOf('Electron') >= 0); if (name == '_blank' && isElectron) { if (url.startsWith('/')) { var r = window.location.href.split('/'); r.pop(); url = r.join('/') + url; } var extension = url.split('.').pop().toLowerCase(); if(extension != 'pdf' || url.startsWith('file://')) { var shell = window.require('electron').shell; shell.openExternal(url); } else { window.open(url, name); } } else if(isElectron && (name == '_top' || name == '_self')) { window.location = url; } else { var newWindow = window.open(url, name); newWindow.focus(); } },
  "getKey": function(key){  return window[key]; }
 },
 "defaultVRPointer": "laser",
 "scrollBarMargin": 2,
 "contentOpaque": false,
 "minWidth": 20,
 "downloadEnabled": false,
 "verticalAlign": "top",
 "layout": "absolute",
 "paddingTop": 0,
 "gap": 10,
 "shadow": false,
 "paddingBottom": 0,
 "mouseWheelEnabled": true,
 "data": {
  "name": "Player485"
 },
 "overflow": "visible",
 "horizontalAlign": "left",
 "scrollBarWidth": 10,
 "definitions": [{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_29B9FEC7_32EB_2740_41C3_E69FA389FEFE",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -35.05,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2E867F44_32EB_2540_417B_632F07053D52",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -133.02,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_28EB5E79_32EB_2740_41A5_0811CB4F0E24",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 177.99,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2ED43F55_32EB_2540_41C2_6CF4AE08D6FB",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -92.45,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_29C2BEF6_32EB_2740_41C7_F23BB426AADE",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 94.58,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": -126.87,
   "backwardYaw": 75.37,
   "distance": 1,
   "panorama": "this.panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 37.18,
   "backwardYaw": -123.73,
   "distance": 1,
   "panorama": "this.panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_143751_00_378",
 "id": "panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C",
 "thumbnailUrl": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_340B287F_2FB7_B938_41C5_7B28404E9F4F",
  "this.overlay_3357CB11_2F88_58C8_41C2_858C39BBE0A4"
 ]
},
{
 "class": "PlayList",
 "items": [
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 0, 1)",
   "media": "this.panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 1, 2)",
   "media": "this.panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 2, 3)",
   "media": "this.panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 3, 4)",
   "media": "this.panorama_20536517_2C99_D560_41C6_36021CA98DBC",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_20536517_2C99_D560_41C6_36021CA98DBC_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 4, 5)",
   "media": "this.panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 5, 6)",
   "media": "this.panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 6, 7)",
   "media": "this.panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 7, 8)",
   "media": "this.panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 8, 9)",
   "media": "this.panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 9, 10)",
   "media": "this.panorama_2058B13C_2C98_4DA0_41A1_3964E251910A",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 10, 11)",
   "media": "this.panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 11, 12)",
   "media": "this.panorama_20279F2F_2C98_75BF_41C0_99581C179788",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_20279F2F_2C98_75BF_41C0_99581C179788_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 12, 13)",
   "media": "this.panorama_20599638_2C98_57A0_41B5_A5D841E24D55",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_20599638_2C98_57A0_41B5_A5D841E24D55_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 13, 14)",
   "media": "this.panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 14, 15)",
   "media": "this.panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 15, 16)",
   "media": "this.panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 16, 17)",
   "media": "this.panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 17, 18)",
   "media": "this.panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 18, 19)",
   "media": "this.panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 19, 20)",
   "media": "this.panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 20, 21)",
   "media": "this.panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 21, 22)",
   "media": "this.panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 22, 23)",
   "media": "this.panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 23, 24)",
   "media": "this.panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 24, 25)",
   "media": "this.panorama_20556E2F_2C98_B7BF_4199_D510D9719841",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_20556E2F_2C98_B7BF_4199_D510D9719841_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 25, 26)",
   "media": "this.panorama_2050358A_2C98_5560_4196_A20C51581287",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_2050358A_2C98_5560_4196_A20C51581287_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 26, 27)",
   "media": "this.panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 27, 28)",
   "media": "this.panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 28, 29)",
   "media": "this.panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 29, 30)",
   "media": "this.panorama_205F1258_2C98_4FE1_41C1_26F3724FE258",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 30, 31)",
   "media": "this.panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 31, 32)",
   "media": "this.panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 32, 33)",
   "media": "this.panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 33, 34)",
   "media": "this.panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 34, 35)",
   "media": "this.panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 35, 36)",
   "media": "this.panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 36, 37)",
   "media": "this.panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 37, 38)",
   "media": "this.panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 38, 39)",
   "media": "this.panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 39, 40)",
   "media": "this.panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 40, 41)",
   "media": "this.panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 41, 42)",
   "media": "this.panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 42, 43)",
   "media": "this.panorama_20589163_2C98_4DA7_41BD_73E99D35823C",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "camera": "this.panorama_20589163_2C98_4DA7_41BD_73E99D35823C_camera"
  },
  {
   "begin": "this.setEndToItemIndex(this.mainPlayList, 43, 0)",
   "media": "this.panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89",
   "camera": "this.panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_camera",
   "class": "PanoramaPlayListItem",
   "player": "this.MainViewerPanoramaPlayer",
   "end": "this.trigger('tourEnded')"
  }
 ],
 "id": "mainPlayList"
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2802FEA9_32EB_27C0_41C8_FD33497FE99A",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -151.61,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 46.98,
   "backwardYaw": -174.35,
   "distance": 1,
   "panorama": "this.panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 144.95,
   "backwardYaw": -75.87,
   "distance": 1,
   "panorama": "this.panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 86.92,
   "backwardYaw": 110.29,
   "distance": 1,
   "panorama": "this.panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_140257_00_342",
 "id": "panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD",
 "thumbnailUrl": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_3D3A2C62_326C_EB40_41BA_E4BEC6389CEF",
  "this.overlay_225D7572_326F_6540_41C3_82CA4A36C4D1",
  "this.overlay_22C3F172_326F_3D40_41B9_D578FC62BFCE"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "hfovMax": 130,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_t.jpg"
  }
 ],
 "vfov": 180,
 "hfov": 360,
 "label": "IMG_20260702_165900_00_382",
 "id": "panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89",
 "thumbnailUrl": "media/panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_t.jpg",
 "partial": false,
 "pitch": 0,
 "class": "Panorama"
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 83.91,
   "backwardYaw": 90.19,
   "distance": 1,
   "panorama": "this.panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_140559_00_347",
 "id": "panorama_2058B13C_2C98_4DA0_41A1_3964E251910A",
 "thumbnailUrl": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_24ACF50D_32FD_3AC0_41A7_9FE13B30DB7E"
 ]
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "panorama": "this.panorama_20556E2F_2C98_B7BF_4199_D510D9719841"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_142110_00_364",
 "id": "panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC",
 "thumbnailUrl": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_04DEA873_2F88_5948_419F_4C5BB345D77B"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 116.94,
   "backwardYaw": 83.03,
   "distance": 1,
   "panorama": "this.panorama_205F1258_2C98_4FE1_41C1_26F3724FE258"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_142602_00_369",
 "id": "panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B",
 "thumbnailUrl": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_39A95D67_2FB8_7B48_41B1_B4AC6F318209"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_20536517_2C99_D560_41C6_36021CA98DBC_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2920EF02_32EB_26C0_41BC_353138698218",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -104.63,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 103.5,
   "backwardYaw": 49.74,
   "distance": 1,
   "panorama": "this.panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -175.6,
   "backwardYaw": 17.08,
   "distance": 1,
   "panorama": "this.panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_141212_00_353",
 "id": "panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D",
 "thumbnailUrl": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_039AFB7B_2FB7_BF38_41C5_5BAD52561925",
  "this.overlay_3F8331E3_3265_1D40_41B4_F055D2D22FAC"
 ]
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 55.52,
   "backwardYaw": -77.5,
   "distance": 1,
   "panorama": "this.panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -66.32,
   "backwardYaw": -2.01,
   "distance": 1,
   "panorama": "this.panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_143458_00_376",
 "id": "panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21",
 "thumbnailUrl": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_36D6D51F_2FBB_A8F8_41C4_8C9C08F3107E",
  "this.overlay_34A52996_2FB8_5BC8_41C5_EA9DB5D8A002"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_20589163_2C98_4DA7_41BD_73E99D35823C_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2DE22D71_32EB_2540_41B9_AF9F53F567CE",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 95.09,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": -115.81,
   "backwardYaw": -103,
   "distance": 1,
   "panorama": "this.panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 7.79,
   "backwardYaw": 5.02,
   "distance": 1,
   "panorama": "this.panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 97.22,
   "backwardYaw": -150.73,
   "distance": 1,
   "panorama": "this.panorama_20279F2F_2C98_75BF_41C0_99581C179788"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -84.41,
   "backwardYaw": 152.49,
   "distance": 1,
   "panorama": "this.panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_140350_00_344",
 "id": "panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18",
 "thumbnailUrl": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_21827B2D_32EC_EEC0_41B6_4D9F5BE8E7C7",
  "this.overlay_26C73B00_32EB_2EC0_41B5_C27B39411BFE",
  "this.overlay_2658AEFD_32EB_6740_419A_401968C7C43B",
  "this.overlay_21197945_32EB_6D40_41C2_5713449E6330"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_28D4DE85_32EB_27C0_41C8_B219A1A9FFB2",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 95.21,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2EC3AF5B_32EB_2540_41C5_47DE0CBE9587",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 124.48,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2E019F73_32EB_2540_4194_949C1DEDD335",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 65.82,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2EBA0F2B_32EB_26C0_41A3_3D771709440A",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -63.06,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2B243E13_32EB_26C0_41B1_2695054DA299",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -174.98,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 17.08,
   "backwardYaw": -175.6,
   "distance": 1,
   "panorama": "this.panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 110.29,
   "backwardYaw": 86.92,
   "distance": 1,
   "panorama": "this.panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_141136_00_352",
 "id": "panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B",
 "thumbnailUrl": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_3C41717B_3267_3D40_41C1_F8C0AD5D55F7",
  "this.overlay_224163C1_3267_1D40_41B9_B9464A7F09B2"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_28FE6E73_32EB_2740_41C4_16B6C3ADF04D",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 102.5,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 134.91,
   "backwardYaw": 168.07,
   "distance": 1,
   "panorama": "this.panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_141408_00_356",
 "id": "panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD",
 "thumbnailUrl": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_0E553C6B_2F89_D958_41B1_22127D47C19C"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2E225F67_32EB_2540_4163_4651E5077486",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 28.26,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2E984F37_32EB_26C0_4187_2FD0AF3F7F03",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 176.61,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 135.16,
   "backwardYaw": -174.1,
   "distance": 1,
   "panorama": "this.panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB"
  },
  {
   "class": "AdjacentPanorama",
   "panorama": "this.panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -151.74,
   "backwardYaw": -52.51,
   "distance": 1,
   "panorama": "this.panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 30.65,
   "backwardYaw": 77.12,
   "distance": 1,
   "panorama": "this.panorama_20556E2F_2C98_B7BF_4199_D510D9719841"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_141600_00_358",
 "id": "panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8",
 "thumbnailUrl": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_0C5AA0D5_2F89_A949_41C4_126346700DD6",
  "this.overlay_0B318892_2F88_59C8_41C5_98AA74C1BB21",
  "this.overlay_0AF223DB_2F88_AF79_41C7_0BD7A9AFA025",
  "this.overlay_091CC17A_2F97_AB38_41C2_ADCA6D1869A8"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2E33AF61_32EB_2540_4198_42A51BC69E23",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -18.46,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 90.19,
   "backwardYaw": 83.91,
   "distance": 1,
   "panorama": "this.panorama_2058B13C_2C98_4DA0_41A1_3964E251910A"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -84.91,
   "backwardYaw": 50.24,
   "distance": 1,
   "panorama": "this.panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 5.02,
   "backwardYaw": 7.79,
   "distance": 1,
   "panorama": "this.panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_140435_00_346",
 "id": "panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358",
 "thumbnailUrl": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_265A274D_32FB_6540_41BD_80740500E508",
  "this.overlay_24DB3CAD_32FB_EBC0_41BE_EBE8C2917B61",
  "this.overlay_240B84AC_32FB_1BC0_41B2_2FFFF3C6AB4B"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_28AE6E5B_32EB_2740_41BE_C8F521D42456",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 20.98,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2E11EF6D_32EB_2540_41C7_EC4524952F35",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -76.5,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": -28.14,
   "backwardYaw": -73.36,
   "distance": 1,
   "panorama": "this.panorama_20556E2F_2C98_B7BF_4199_D510D9719841"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_142154_00_365",
 "id": "panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2",
 "thumbnailUrl": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_0A424E64_2F98_5948_418B_4BC9EC103027"
 ]
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 77.12,
   "backwardYaw": 30.65,
   "distance": 1,
   "panorama": "this.panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 8.79,
   "backwardYaw": -174.1,
   "distance": 1,
   "panorama": "this.panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -73.36,
   "backwardYaw": -28.14,
   "distance": 1,
   "panorama": "this.panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_141958_00_362",
 "id": "panorama_20556E2F_2C98_B7BF_4199_D510D9719841",
 "thumbnailUrl": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_09DBBAC4_2F9B_F948_41C3_8EFF8C99E627",
  "this.overlay_091BE03C_2F98_6938_41C2_9037CFBECF0C",
  "this.overlay_092DF113_2F98_A8C8_41C0_72D0B8CBB87C"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2B29CE07_32EB_26C0_4184_85E12F1A9FED",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -69.71,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 92.2,
   "backwardYaw": -85.42,
   "distance": 1,
   "panorama": "this.panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C"
  },
  {
   "class": "AdjacentPanorama",
   "panorama": "this.panorama_20556E2F_2C98_B7BF_4199_D510D9719841"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 168.07,
   "backwardYaw": 134.91,
   "distance": 1,
   "panorama": "this.panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_141324_00_355",
 "id": "panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D",
 "thumbnailUrl": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_0F9F50C4_2F88_E948_4184_D2A0922F68B8",
  "this.overlay_0EF1CD53_2F88_5B48_41A2_3D0E6A1C93A1",
  "this.overlay_0E2E941C_2F88_E8F8_41AF_871639AE983C"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_28998E61_32EB_2740_41BC_019E4819EA8D",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 42.33,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_296C2F19_32EB_26C0_41B8_63BC7FF4477E",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -102.88,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": -23.11,
   "backwardYaw": 161.54,
   "distance": 1,
   "panorama": "this.panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -52.51,
   "backwardYaw": -151.74,
   "distance": 1,
   "panorama": "this.panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 49.74,
   "backwardYaw": 103.5,
   "distance": 1,
   "panorama": "this.panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 79.64,
   "backwardYaw": -114.18,
   "distance": 1,
   "panorama": "this.panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -85.42,
   "backwardYaw": 92.2,
   "distance": 1,
   "panorama": "this.panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_141244_00_354",
 "id": "panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C",
 "thumbnailUrl": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_3372DB1F_2F89_F8F8_41B2_4A2DA0CEC0FF",
  "this.overlay_32E1109E_2F89_A9F8_41BD_CDC406041CC7",
  "this.overlay_322B0AD8_2F89_B978_41C6_479651166031",
  "this.overlay_0E5F837D_2F88_EF39_41BA_13EB92C250E4",
  "this.overlay_0C541F73_2F88_B748_41B6_10234C2EFE1D"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_20556E2F_2C98_B7BF_4199_D510D9719841_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "hfovMax": 130,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_t.jpg"
  }
 ],
 "vfov": 180,
 "hfov": 360,
 "label": "IMG_20260702_140803_00_350",
 "id": "panorama_20599638_2C98_57A0_41B5_A5D841E24D55",
 "thumbnailUrl": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_t.jpg",
 "partial": false,
 "pitch": 0,
 "class": "Panorama",
 "overlays": [
  "this.overlay_2AF25B5C_32FD_2D40_41BA_F188331B0884"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_28C0DE8B_32EB_27C0_41B6_07597C7560B4",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 160.91,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2B76AE31_32EB_26C0_41AC_1B259C57E484",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -130.26,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2E7FEF79_32EB_2540_41A0_9D2AED2F9C71",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -87.8,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2BC11DF0_32EB_2540_4196_5050438AE5E8",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 70.22,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_29A78ED2_32EB_2740_41AD_48E6D83A1C9C",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -96.09,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_29F42EE4_32EB_2740_41B6_E8104C027B26",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 103.13,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_285D8EBB_32EB_27C0_41A9_CCEF21C47D3B",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -82.78,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_29D22EF0_32EB_2740_41C5_7B3F0064F7B3",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -69.84,
  "pitch": 0
 }
},
{
 "hfovMax": 130,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_t.jpg"
  }
 ],
 "vfov": 180,
 "hfov": 360,
 "label": "IMG_20260702_141859_00_361",
 "id": "panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21",
 "thumbnailUrl": "media/panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_t.jpg",
 "partial": false,
 "pitch": 0,
 "class": "Panorama"
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 159.53,
   "backwardYaw": 0.5,
   "distance": 1,
   "panorama": "this.panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -19.09,
   "backwardYaw": 28.39,
   "distance": 1,
   "panorama": "this.panorama_20536517_2C99_D560_41C6_36021CA98DBC"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_140138_00_340",
 "id": "panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E",
 "thumbnailUrl": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_232E0F5D_32ED_2540_41BE_6921EC53B86B",
  "this.overlay_2072D4B4_32EF_3BC0_41AC_FA32C56882A0"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_28810E6D_32EB_2740_41BC_CE0094999566",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 171.71,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2B2EAE0D_32EB_26C0_41C7_6E094CBBA505",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 77,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_29300EFC_32EB_2740_41BF_BDC016547267",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -45.09,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2896AE67_32EB_2740_41BB_8AECE01647FC",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 167.44,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_20279F2F_2C98_75BF_41C0_99581C179788_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_29964ED8_32EB_2740_41BC_DE37811A79D1",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -129.76,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2B1C3E19_32EB_26C3_41C4_C3227BBBA5B1",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 29.27,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_20584647_2C98_B7EF_41C0_C5AF85ABBB21_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "panorama": "this.panorama_20556E2F_2C98_B7BF_4199_D510D9719841"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_142031_00_363",
 "id": "panorama_2050358A_2C98_5560_4196_A20C51581287",
 "thumbnailUrl": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_05294994_2F88_BBC8_417A_AE76ABFAC33E"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "hfovMax": 130,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_t.jpg"
  }
 ],
 "vfov": 180,
 "hfov": 360,
 "label": "IMG_20260702_165843_00_381",
 "id": "panorama_20589163_2C98_4DA7_41BD_73E99D35823C",
 "thumbnailUrl": "media/panorama_20589163_2C98_4DA7_41BD_73E99D35823C_t.jpg",
 "partial": false,
 "pitch": 0,
 "class": "Panorama"
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2816DEA3_32EB_27C0_41B4_E924EB095739",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -179.5,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2B7BBE2C_32EB_26C0_419E_B027F05D47DD",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -96.97,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 79.26,
   "backwardYaw": -76.87,
   "distance": 1,
   "panorama": "this.panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -8.29,
   "backwardYaw": 162.67,
   "distance": 1,
   "panorama": "this.panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -109.78,
   "backwardYaw": 110.16,
   "distance": 1,
   "panorama": "this.panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_143028_00_373",
 "id": "panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8",
 "thumbnailUrl": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_38651412_2FB9_E8C8_41C5_AB77468D3B8F",
  "this.overlay_37EAE9C8_2FB9_DB59_4186_FF6FBC98785C",
  "this.overlay_3816B355_2FB8_6F48_41C5_1268FF287E65"
 ]
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 45.72,
   "backwardYaw": 177.24,
   "distance": 1,
   "panorama": "this.panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -137.67,
   "backwardYaw": -84.79,
   "distance": 1,
   "panorama": "this.panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_142745_00_371",
 "id": "panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B",
 "thumbnailUrl": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_202FFC63_2F88_D948_41C4_F5F73ACE3321",
  "this.overlay_3F8EECD5_2F88_B948_41BD_ED3BC64C4CB9"
 ]
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 110.16,
   "backwardYaw": -109.78,
   "distance": 1,
   "panorama": "this.panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -77.5,
   "backwardYaw": 55.52,
   "distance": 1,
   "panorama": "this.panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_143208_00_375",
 "id": "panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD",
 "thumbnailUrl": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_37D4AE79_2FB8_D938_4198_2156E31BF796",
  "this.overlay_35C5EC27_2FB8_58C8_41A9_8AB7550D4132"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2EF66F4A_32EB_2540_41B8_E088C5797C77",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -20.47,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2BC88DE4_32EB_2540_41C7_C771A3A6BC90",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 156.89,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2EA84F31_32EB_26C0_41B2_4C8CD7BF82B9",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 91.19,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "panorama": "this.panorama_20599638_2C98_57A0_41B5_A5D841E24D55"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 30.9,
   "backwardYaw": -163.04,
   "distance": 1,
   "panorama": "this.panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -150.73,
   "backwardYaw": 97.22,
   "distance": 1,
   "panorama": "this.panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_140728_00_349",
 "id": "panorama_20279F2F_2C98_75BF_41C0_99581C179788",
 "thumbnailUrl": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_243F3735_32FD_26C0_41BE_7C175CC3E548",
  "this.overlay_2470A4AC_32FD_3BC0_41C6_52C3E08D8C2C",
  "this.overlay_24569D24_32FD_2AC0_41C1_1DDF467A1C81"
 ]
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": -103,
   "backwardYaw": -115.81,
   "distance": 1,
   "panorama": "this.panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_140410_00_345",
 "id": "panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F",
 "thumbnailUrl": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_26F990D5_32E5_1B40_41C8_8B35FA2236C4"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2B00DE26_32EB_26C0_4139_D61096D0DE20",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -44.84,
  "pitch": 0
 }
},
{
 "hfovMax": 130,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_t.jpg"
  }
 ],
 "vfov": 180,
 "hfov": 360,
 "label": "IMG_20260702_165819_00_380",
 "id": "panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA",
 "thumbnailUrl": "media/panorama_2049CA7A_2C9B_BFA1_4178_420CF4945BAA_t.jpg",
 "partial": false,
 "pitch": 0,
 "class": "Panorama"
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2BD42DDD_32EB_2540_41BE_64B08AA2F643",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 151.86,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_28B37E55_32EB_2740_41AC_73E61DED1FE5",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -100.36,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_20599638_2C98_57A0_41B5_A5D841E24D55_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_286EDEB5_32EB_27C0_41B6_DD5E2F4D970C",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 16.96,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2DE8AD6B_32EB_2540_41C6_BA26F5EF647A",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 64.19,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_28E7CE7F_32EB_2740_419B_32CFD572F694",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -2.76,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2985AEDE_32EB_2740_41A4_4453F1EE64BA",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -172.21,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2B3CFDFB_32EB_2540_41A7_CE307E53C7DB",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 5.65,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_29A99ECD_32EB_2740_41C6_9F4B17C3B8EE",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 95.59,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_2050358A_2C98_5560_4196_A20C51581287_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 28.39,
   "backwardYaw": -19.09,
   "distance": 1,
   "panorama": "this.panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_140215_00_341",
 "id": "panorama_20536517_2C99_D560_41C6_36021CA98DBC",
 "thumbnailUrl": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_202A0F8D_32EF_25C0_41B6_CD8888CD2D10"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_295CEF1F_32EB_26C0_41C9_2165A0CA26EA",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -171.21,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2B179E1F_32EB_26FF_41BB_0797009BACCA",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -27.51,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2B6F4E37_32EB_26C0_41C0_F817CCD849B6",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -162.92,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 177.24,
   "backwardYaw": 45.72,
   "distance": 1,
   "panorama": "this.panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -114.18,
   "backwardYaw": 79.64,
   "distance": 1,
   "panorama": "this.panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -3.39,
   "backwardYaw": -159.02,
   "distance": 1,
   "panorama": "this.panorama_205F1258_2C98_4FE1_41C1_26F3724FE258"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_142323_00_366",
 "id": "panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C",
 "thumbnailUrl": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_3F7C3578_2F89_AB38_419D_673D8B878E25",
  "this.overlay_3C86D057_2F98_E948_41B1_9C1B8674689B",
  "this.overlay_3AD0725E_2F88_6978_41C7_85CFE783FFA8"
 ]
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 75.37,
   "backwardYaw": -126.87,
   "distance": 1,
   "panorama": "this.panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_143810_00_379",
 "id": "panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803",
 "thumbnailUrl": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_329E204F_2F88_A958_419C_80B1FA61286D"
 ]
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 50.24,
   "backwardYaw": -84.91,
   "distance": 1,
   "panorama": "this.panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_140647_00_348",
 "id": "panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5",
 "thumbnailUrl": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_248C922D_32FD_1EC0_41C4_47A6FC7D0058"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_290EDF0E_32EB_26C0_41C5_BF411B151781",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 5.9,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2DD7ED7D_32EB_2540_41C7_730460F0C964",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 5.9,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2BCD9DEA_32EB_2540_41BE_7598729CA2BC",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -89.81,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_282AFE97_32EB_27C0_41C3_5E4FDA682984",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -93.08,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 83.03,
   "backwardYaw": 116.94,
   "distance": 1,
   "panorama": "this.panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -55.52,
   "backwardYaw": -88.81,
   "distance": 1,
   "panorama": "this.panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -159.02,
   "backwardYaw": -3.39,
   "distance": 1,
   "panorama": "this.panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 23.11,
   "backwardYaw": -111.04,
   "distance": 1,
   "panorama": "this.panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_142403_00_367",
 "id": "panorama_205F1258_2C98_4FE1_41C1_26F3724FE258",
 "thumbnailUrl": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_3945A2CC_2F8B_A958_41C6_6536052CEEE9",
  "this.overlay_3B6FFA6A_2F88_5958_41C0_5C457A1863BD",
  "this.overlay_3C2EF4AE_2F88_69D8_418A_8B928DADCCD2",
  "this.overlay_3A143BB5_2F88_5FC8_41BF_F2606B305090"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2E885F3D_32EB_26C3_41A5_98C2D55257FF",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 68.96,
  "pitch": 0
 }
},
{
 "viewerArea": "this.MainViewer",
 "displayPlaybackBar": true,
 "class": "PanoramaPlayer",
 "touchControlMode": "drag_rotation",
 "id": "MainViewerPanoramaPlayer",
 "gyroscopeVerticalDraggingEnabled": true,
 "mouseControlMode": "drag_acceleration"
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2B4FBE49_32EB_2740_41C1_B523A469A50D",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -11.93,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_291E0F08_32EB_26C0_41B7_2FE068BCE7A3",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 56.27,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_28709EAE_32EB_27C0_41A7_FB6D0D7716F3",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 53.13,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": -163.04,
   "backwardYaw": 30.9,
   "distance": 1,
   "panorama": "this.panorama_20279F2F_2C98_75BF_41C0_99581C179788"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_140838_00_351",
 "id": "panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E",
 "thumbnailUrl": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_257D4C05_32FF_2AC0_41C0_3F6B899C0555"
 ]
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": -174.1,
   "backwardYaw": 135.16,
   "distance": 1,
   "panorama": "this.panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_141718_00_359",
 "id": "panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB",
 "thumbnailUrl": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_0ACC1A3B_2F98_5938_41B0_7CCA7610D103"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2B324E01_32EB_26C0_41AB_D17C5D806EDA",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 104.13,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2B54CE43_32EB_2740_4191_8DEB2E8CC8B4",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 113.68,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2EE59F4F_32EB_2540_41AC_8BD2CF26D425",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -100.74,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2B5A4E3D_32EB_26C0_41B6_9013484B1CC8",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -142.82,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_205E0871_2C98_5BA0_41BC_6DF7B6636B89_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": -123.73,
   "backwardYaw": 37.18,
   "distance": 1,
   "panorama": "this.panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -2.01,
   "backwardYaw": -66.32,
   "distance": 1,
   "panorama": "this.panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_143725_00_377",
 "id": "panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6",
 "thumbnailUrl": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_3546B28D_2FB9_A9D8_41A5_4CD284ACF691",
  "this.overlay_34C03F7E_2FB8_D738_41C4_1634F5230E74"
 ]
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": -76.87,
   "backwardYaw": 79.26,
   "distance": 1,
   "panorama": "this.panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": -12.56,
   "backwardYaw": 87.55,
   "distance": 1,
   "panorama": "this.panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_143126_00_374",
 "id": "panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3",
 "thumbnailUrl": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_2263B9BA_2F88_DB38_41C5_054DCA46D850",
  "this.overlay_22CBECF0_2F88_D948_41AC_772969ABF684"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": -75.87,
   "backwardYaw": 144.95,
   "distance": 1,
   "panorama": "this.panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 152.49,
   "backwardYaw": -84.41,
   "distance": 1,
   "panorama": "this.panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_140331_00_343",
 "id": "panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790",
 "thumbnailUrl": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_20D44F9D_32EF_25C0_4180_3FE01A29B1B7",
  "this.overlay_21949F1D_32ED_26C0_41B0_122EFD3A64BB"
 ]
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": -174.1,
   "backwardYaw": 8.79,
   "distance": 1,
   "panorama": "this.panorama_20556E2F_2C98_B7BF_4199_D510D9719841"
  },
  {
   "class": "AdjacentPanorama",
   "panorama": "this.panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC"
  },
  {
   "class": "AdjacentPanorama",
   "panorama": "this.panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_141806_00_360",
 "id": "panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E",
 "thumbnailUrl": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_07A88E52_2F98_5948_41B0_9BEA34A456AF",
  "this.overlay_02C91B7D_2F88_FF38_41BF_8F570C9EAED1",
  "this.overlay_033C2A8A_2F89_B9D8_41C5_CB0FCA56D020"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2BC74DF6_32EB_2540_4184_AB66846E4A5C",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -124.48,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": -111.04,
   "backwardYaw": 23.11,
   "distance": 1,
   "panorama": "this.panorama_205F1258_2C98_4FE1_41C1_26F3724FE258"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_142510_00_368",
 "id": "panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD",
 "thumbnailUrl": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_3AC3531F_2FB8_A8F8_41C3_D503EAF381BA"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_297C5F14_32EB_26C0_41C6_21D1ABFCA84D",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 127.49,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2818EE9D_32EB_27C0_41AB_0D493671CB7F",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -156.89,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_283EDE91_32EB_27C0_41C3_2F016FDB6E9D",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 4.4,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": 161.54,
   "backwardYaw": -23.11,
   "distance": 1,
   "panorama": "this.panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_141501_00_357",
 "id": "panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC",
 "thumbnailUrl": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_0D06FFFC_2F8B_B738_41C3_E8281FF7A978"
 ]
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": -84.79,
   "backwardYaw": -137.67,
   "distance": 1,
   "panorama": "this.panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 87.55,
   "backwardYaw": -12.56,
   "distance": 1,
   "panorama": "this.panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 162.67,
   "backwardYaw": -8.29,
   "distance": 1,
   "panorama": "this.panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_142859_00_372",
 "id": "panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED",
 "thumbnailUrl": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_20812ADD_2F88_7978_41B9_7CF6BD61B621",
  "this.overlay_21254CCE_2F89_B958_41A9_8C8A5AAFA556",
  "this.overlay_3E7C2000_2F98_E8C8_41BD_69A0E1E99480"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_29E22EEA_32EB_2740_41B1_5832D54670C4",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -17.33,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_28B86E4F_32EB_2740_4188_AB91DCE3ECBD",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -134.28,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": -88.81,
   "backwardYaw": -55.52,
   "distance": 1,
   "panorama": "this.panorama_205F1258_2C98_4FE1_41C1_26F3724FE258"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_142638_00_370",
 "id": "panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D",
 "thumbnailUrl": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_3911E427_2FB9_A8C8_41C3_B2187CD9EDE5"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_294B8F25_32EB_26C0_41B2_6FCF10006738",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -149.1,
  "pitch": 0
 }
},
{
 "adjacentPanoramas": [
  {
   "class": "AdjacentPanorama",
   "yaw": -174.35,
   "backwardYaw": 46.98,
   "distance": 1,
   "panorama": "this.panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD"
  },
  {
   "class": "AdjacentPanorama",
   "yaw": 0.5,
   "backwardYaw": 159.53,
   "distance": 1,
   "panorama": "this.panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E"
  }
 ],
 "hfov": 360,
 "label": "IMG_20260702_140101_00_339",
 "id": "panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608",
 "thumbnailUrl": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_t.jpg",
 "pitch": 0,
 "class": "Panorama",
 "hfovMax": 130,
 "partial": false,
 "frames": [
  {
   "back": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/b/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/b/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/b/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/b/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "front": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/f/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/f/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/f/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/f/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "top": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/u/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/u/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/u/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/u/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "right": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/r/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/r/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/r/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/r/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "class": "CubicPanoramaFrame",
   "bottom": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/d/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/d/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/d/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/d/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "left": {
    "class": "ImageResource",
    "levels": [
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/l/0/{row}_{column}.jpg",
      "width": 4096,
      "rowCount": 8,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 8,
      "height": 4096
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/l/1/{row}_{column}.jpg",
      "width": 2048,
      "rowCount": 4,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 4,
      "height": 2048
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/l/2/{row}_{column}.jpg",
      "width": 1024,
      "rowCount": 2,
      "tags": "ondemand",
      "class": "TiledImageResourceLevel",
      "colCount": 2,
      "height": 1024
     },
     {
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0/l/3/{row}_{column}.jpg",
      "width": 512,
      "rowCount": 1,
      "tags": [
       "ondemand",
       "preload"
      ],
      "class": "TiledImageResourceLevel",
      "colCount": 1,
      "height": 512
     }
    ]
   },
   "thumbnailUrl": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_t.jpg"
  }
 ],
 "vfov": 180,
 "overlays": [
  "this.overlay_23900625_32EB_26C0_41B0_0E64528375E4",
  "this.overlay_2094D91F_32EB_2AC0_41C1_9CF9BC841088"
 ]
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_284A1EC1_32EB_2740_41B5_C40625B2ACF5",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 106.64,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "camera_2DDD3D77_32EB_2540_41AA_36A8837102A7",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": -149.35,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "automaticZoomSpeed": 10,
 "initialSequence": {
  "restartMovementOnUserInteraction": false,
  "movements": [
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_in",
    "yawDelta": 18.5
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "linear",
    "yawDelta": 323
   },
   {
    "class": "DistancePanoramaCameraMovement",
    "yawSpeed": 7.96,
    "easing": "cubic_out",
    "yawDelta": 18.5
   }
  ],
  "class": "PanoramaCameraSequence"
 },
 "class": "PanoramaCamera",
 "id": "panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_camera",
 "initialPosition": {
  "class": "PanoramaCameraPosition",
  "yaw": 0,
  "pitch": 0
 }
},
{
 "playbackBarBorderColor": "#FFFFFF",
 "toolTipPaddingRight": 6,
 "toolTipBorderSize": 1,
 "id": "MainViewer",
 "toolTipPaddingTop": 4,
 "paddingLeft": 0,
 "progressBorderRadius": 0,
 "toolTipPaddingLeft": 6,
 "playbackBarProgressBackgroundColorRatios": [
  0
 ],
 "borderRadius": 0,
 "toolTipDisplayTime": 600,
 "playbackBarHeadShadowBlurRadius": 3,
 "playbackBarLeft": 0,
 "width": "100%",
 "progressBackgroundColorRatios": [
  0
 ],
 "minHeight": 50,
 "toolTipBorderRadius": 3,
 "playbackBarHeadBackgroundColorRatios": [
  0,
  1
 ],
 "playbackBarHeadHeight": 15,
 "progressBarBorderColor": "#000000",
 "progressBackgroundColorDirection": "vertical",
 "progressBorderColor": "#000000",
 "progressBarBackgroundColorRatios": [
  0
 ],
 "playbackBarBottom": 5,
 "playbackBarHeadShadowVerticalLength": 0,
 "minWidth": 100,
 "playbackBarHeadOpacity": 1,
 "toolTipBorderColor": "#767676",
 "toolTipShadowSpread": 0,
 "playbackBarProgressBackgroundColorDirection": "vertical",
 "progressBarBackgroundColor": [
  "#3399FF"
 ],
 "progressBackgroundColor": [
  "#FFFFFF"
 ],
 "toolTipOpacity": 1,
 "toolTipFontSize": "1.11vmin",
 "height": "100%",
 "playbackBarBackgroundColor": [
  "#FFFFFF"
 ],
 "playbackBarHeadWidth": 6,
 "toolTipShadowBlurRadius": 3,
 "playbackBarHeight": 10,
 "playbackBarBackgroundColorDirection": "vertical",
 "toolTipTextShadowColor": "#000000",
 "shadow": false,
 "toolTipTextShadowBlurRadius": 3,
 "playbackBarRight": 0,
 "toolTipFontWeight": "normal",
 "playbackBarProgressBorderSize": 0,
 "transitionMode": "blending",
 "toolTipShadowHorizontalLength": 0,
 "toolTipPaddingBottom": 4,
 "playbackBarProgressBorderRadius": 0,
 "progressBarBorderRadius": 0,
 "progressBarBorderSize": 0,
 "toolTipShadowVerticalLength": 0,
 "toolTipShadowColor": "#333333",
 "class": "ViewerArea",
 "playbackBarBorderRadius": 0,
 "playbackBarHeadBorderRadius": 0,
 "paddingRight": 0,
 "playbackBarProgressBorderColor": "#000000",
 "playbackBarHeadBorderColor": "#000000",
 "toolTipShadowOpacity": 1,
 "progressLeft": 0,
 "playbackBarHeadBorderSize": 0,
 "playbackBarProgressOpacity": 1,
 "borderSize": 0,
 "playbackBarBorderSize": 0,
 "propagateClick": false,
 "toolTipTextShadowOpacity": 0,
 "toolTipFontStyle": "normal",
 "toolTipFontFamily": "Arial",
 "vrPointerSelectionColor": "#FF6600",
 "playbackBarBackgroundOpacity": 1,
 "playbackBarHeadBackgroundColor": [
  "#111111",
  "#666666"
 ],
 "displayTooltipInTouchScreens": true,
 "playbackBarHeadShadowColor": "#000000",
 "vrPointerSelectionTime": 2000,
 "progressRight": 0,
 "firstTransitionDuration": 0,
 "progressOpacity": 1,
 "progressBarBackgroundColorDirection": "vertical",
 "playbackBarHeadShadow": true,
 "progressBottom": 0,
 "toolTipBackgroundColor": "#F6F6F6",
 "paddingTop": 0,
 "progressHeight": 10,
 "playbackBarHeadBackgroundColorDirection": "vertical",
 "progressBackgroundOpacity": 1,
 "toolTipFontColor": "#606060",
 "playbackBarProgressBackgroundColor": [
  "#3399FF"
 ],
 "playbackBarOpacity": 1,
 "playbackBarHeadShadowHorizontalLength": 0,
 "paddingBottom": 0,
 "vrPointerColor": "#FFFFFF",
 "progressBarOpacity": 1,
 "playbackBarHeadShadowOpacity": 0.7,
 "transitionDuration": 500,
 "progressBorderSize": 0,
 "data": {
  "name": "Main Viewer"
 }
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6, this.camera_291E0F08_32EB_26C0_41B7_2FE068BCE7A3); this.mainPlayList.set('selectedIndex', 38)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 10.7,
   "image": "this.AnimatedImageResource_2B20229E_32FB_1FC0_41B6_F334F8B27A0F",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -7.73,
   "yaw": 37.18,
   "distance": 100
  }
 ],
 "id": "overlay_340B287F_2FB7_B938_41C5_7B28404E9F4F",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 10.7,
   "yaw": 37.18,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -7.73
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803, this.camera_2920EF02_32EB_26C0_41BC_353138698218); this.mainPlayList.set('selectedIndex', 40)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 9.76,
   "image": "this.AnimatedImageResource_2B21A29F_32FB_1FC0_41AB_2E6C5D2CBDCD",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -4.96,
   "yaw": -126.87,
   "distance": 100
  }
 ],
 "id": "overlay_3357CB11_2F88_58C8_41C2_858C39BBE0A4",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 9.76,
   "yaw": -126.87,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -4.96
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B, this.camera_2B29CE07_32EB_26C0_4184_85E12F1A9FED); this.mainPlayList.set('selectedIndex', 14)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.8,
   "image": "this.AnimatedImageResource_2BC83297_32FB_1FC0_41B6_038759C92AD5",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -4.21,
   "yaw": 86.92,
   "distance": 100
  }
 ],
 "id": "overlay_3D3A2C62_326C_EB40_41BA_E4BEC6389CEF",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.8,
   "yaw": 86.92,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -4.21
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790, this.camera_2B324E01_32EB_26C0_41AB_D17C5D806EDA); this.mainPlayList.set('selectedIndex', 5)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 19.42,
   "image": "this.AnimatedImageResource_2BC9A297_32FB_1FC0_41C5_CE4401666F2F",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -27.32,
   "yaw": 144.95,
   "distance": 100
  }
 ],
 "id": "overlay_225D7572_326F_6540_41C3_82CA4A36C4D1",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 19.42,
   "yaw": 144.95,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -27.32
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608, this.camera_2B3CFDFB_32EB_2540_41A7_CE307E53C7DB); this.mainPlayList.set('selectedIndex', 1)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.86,
   "image": "this.AnimatedImageResource_2BC9E297_32FB_1FC0_41A5_F255519409A9",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": 0.06,
   "yaw": 46.98,
   "distance": 100
  }
 ],
 "id": "overlay_22C3F172_326F_3D40_41B9_D578FC62BFCE",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.86,
   "yaw": 46.98,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0_HS_2_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": 0.06
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358, this.camera_2BCD9DEA_32EB_2540_41BE_7598729CA2BC); this.mainPlayList.set('selectedIndex', 8)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.63,
   "image": "this.AnimatedImageResource_2B347298_32FB_1FC0_41C0_178E37D4E827",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -8.23,
   "yaw": 83.91,
   "distance": 100
  }
 ],
 "id": "overlay_24ACF50D_32FD_3AC0_41A7_9FE13B30DB7E",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.63,
   "yaw": 83.91,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -8.23
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.mainPlayList.set('selectedIndex', 24)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.84,
   "image": "this.AnimatedImageResource_2B3E329B_32FB_1FC0_41C7_DB7DAD2A8960",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": 2.07,
   "yaw": 29.9,
   "distance": 100
  }
 ],
 "id": "overlay_04DEA873_2F88_5948_419F_4C5BB345D77B",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.84,
   "yaw": 29.9,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": 2.07
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205F1258_2C98_4FE1_41C1_26F3724FE258, this.camera_2B7BBE2C_32EB_26C0_419E_B027F05D47DD); this.mainPlayList.set('selectedIndex', 29)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 25.47,
   "image": "this.AnimatedImageResource_2B3BA29D_32FB_1FC0_41C1_B5528E9119D2",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -6.22,
   "yaw": 116.94,
   "distance": 100
  }
 ],
 "id": "overlay_39A95D67_2FB8_7B48_41B1_B4AC6F318209",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 25.47,
   "yaw": 116.94,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -6.22
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C, this.camera_2B76AE31_32EB_26C0_41AC_1B259C57E484); this.mainPlayList.set('selectedIndex', 16)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 20.6,
   "image": "this.AnimatedImageResource_2B36F299_32FB_1FC0_41BF_123AFDDCBDDE",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -19.53,
   "yaw": 103.5,
   "distance": 100
  }
 ],
 "id": "overlay_039AFB7B_2FB7_BF38_41C5_5BAD52561925",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 20.6,
   "yaw": 103.5,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -19.53
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B, this.camera_2B6F4E37_32EB_26C0_41C0_F817CCD849B6); this.mainPlayList.set('selectedIndex', 14)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.29,
   "image": "this.AnimatedImageResource_2B360299_32FB_1FC0_41A0_BC4297D417CE",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": 13.13,
   "yaw": -175.6,
   "distance": 100
  }
 ],
 "id": "overlay_3F8331E3_3265_1D40_41B4_F055D2D22FAC",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.29,
   "yaw": -175.6,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": 13.13
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD, this.camera_28FE6E73_32EB_2740_41C4_16B6C3ADF04D); this.mainPlayList.set('selectedIndex', 36)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 11.3,
   "image": "this.AnimatedImageResource_2B20929E_32FB_1FC0_41B6_7C5A3A00AA22",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -2.07,
   "yaw": 55.52,
   "distance": 100
  }
 ],
 "id": "overlay_36D6D51F_2FBB_A8F8_41C4_8C9C08F3107E",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 11.3,
   "yaw": 55.52,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -2.07
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6, this.camera_28EB5E79_32EB_2740_41A5_0811CB4F0E24); this.mainPlayList.set('selectedIndex', 38)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 10.3,
   "image": "this.AnimatedImageResource_2B20229E_32FB_1FC0_41B4_13B192EE67B8",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -0.19,
   "yaw": -66.32,
   "distance": 100
  }
 ],
 "id": "overlay_34A52996_2FB8_5BC8_41C5_EA9DB5D8A002",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 10.3,
   "yaw": -66.32,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -0.19
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790, this.camera_2B179E1F_32EB_26FF_41BB_0797009BACCA); this.mainPlayList.set('selectedIndex', 5)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.82,
   "image": "this.AnimatedImageResource_2BCAE297_32FB_1FC0_41C5_5B62D9CA8693",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -3.2,
   "yaw": -84.41,
   "distance": 100
  }
 ],
 "id": "overlay_21827B2D_32EC_EEC0_41B6_4D9F5BE8E7C7",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.82,
   "yaw": -84.41,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -3.2
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F, this.camera_2B2EAE0D_32EB_26C0_41C7_6E094CBBA505); this.mainPlayList.set('selectedIndex', 7)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.64,
   "image": "this.AnimatedImageResource_2BCA2297_32FB_1FC0_41B0_F82A8B827BE6",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -7.98,
   "yaw": -115.81,
   "distance": 100
  }
 ],
 "id": "overlay_26C73B00_32EB_2EC0_41B5_C27B39411BFE",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.64,
   "yaw": -115.81,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -7.98
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358, this.camera_2B243E13_32EB_26C0_41B1_2695054DA299); this.mainPlayList.set('selectedIndex', 8)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.69,
   "image": "this.AnimatedImageResource_2BCA7297_32FB_1FC0_41BD_4E289BAFB7CF",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -6.97,
   "yaw": 7.79,
   "distance": 100
  }
 ],
 "id": "overlay_2658AEFD_32EB_6740_419A_401968C7C43B",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.69,
   "yaw": 7.79,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0_HS_2_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -6.97
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20279F2F_2C98_75BF_41C0_99581C179788, this.camera_2B1C3E19_32EB_26C3_41C4_C3227BBBA5B1); this.mainPlayList.set('selectedIndex', 11)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 20.57,
   "image": "this.AnimatedImageResource_2BCB8298_32FB_1FC0_4170_037618EE0AFE",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -19.78,
   "yaw": 97.22,
   "distance": 100
  }
 ],
 "id": "overlay_21197945_32EB_6D40_41C2_5713449E6330",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 20.57,
   "yaw": 97.22,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0_HS_3_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -19.78
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D, this.camera_283EDE91_32EB_27C0_41C3_2F016FDB6E9D); this.mainPlayList.set('selectedIndex', 15)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.23,
   "image": "this.AnimatedImageResource_2B353299_32FB_1FC0_41B5_98296F7DB4B5",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -13.75,
   "yaw": 17.08,
   "distance": 100
  }
 ],
 "id": "overlay_3C41717B_3267_3D40_41C1_F8C0AD5D55F7",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.23,
   "yaw": 17.08,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -13.75
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD, this.camera_282AFE97_32EB_27C0_41C3_5E4FDA682984); this.mainPlayList.set('selectedIndex', 4)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.48,
   "image": "this.AnimatedImageResource_2B355299_32FB_1FC0_41AC_11EC7D912E02",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": 10.61,
   "yaw": 110.29,
   "distance": 100
  }
 ],
 "id": "overlay_224163C1_3267_1D40_41B9_B9464A7F09B2",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.48,
   "yaw": 110.29,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": 10.61
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D, this.camera_2B4FBE49_32EB_2740_41C1_B523A469A50D); this.mainPlayList.set('selectedIndex', 17)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.53,
   "image": "this.AnimatedImageResource_2B32E29A_32FB_1FC0_41BC_0FFC40C54186",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -9.99,
   "yaw": 134.91,
   "distance": 100
  }
 ],
 "id": "overlay_0E553C6B_2F89_D958_41B1_22127D47C19C",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.53,
   "yaw": 134.91,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -9.99
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C, this.camera_297C5F14_32EB_26C0_41C6_21D1ABFCA84D); this.mainPlayList.set('selectedIndex', 16)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.82,
   "image": "this.AnimatedImageResource_2B33829A_32FB_1FC0_41A5_215351B5D1A2",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -3.45,
   "yaw": -151.74,
   "distance": 100
  }
 ],
 "id": "overlay_0C5AA0D5_2F89_A949_41C4_126346700DD6",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.82,
   "yaw": -151.74,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -3.45
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20556E2F_2C98_B7BF_4199_D510D9719841, this.camera_296C2F19_32EB_26C0_41B8_63BC7FF4477E); this.mainPlayList.set('selectedIndex', 24)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.85,
   "image": "this.AnimatedImageResource_2B33D29A_32FB_1FC0_4175_9F168C1B4AF0",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -1.44,
   "yaw": 30.65,
   "distance": 100
  }
 ],
 "id": "overlay_0B318892_2F88_59C8_41C5_98AA74C1BB21",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.85,
   "yaw": 30.65,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -1.44
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.mainPlayList.set('selectedIndex', 22)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.86,
   "image": "this.AnimatedImageResource_2B33529A_32FB_1FC0_41C1_54D376687AD6",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": 0.06,
   "yaw": 73.36,
   "distance": 100
  }
 ],
 "id": "overlay_0AF223DB_2F88_AF79_41C7_0BD7A9AFA025",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.86,
   "yaw": 73.36,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0_HS_2_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": 0.06
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB, this.camera_290EDF0E_32EB_26C0_41C5_BF411B151781); this.mainPlayList.set('selectedIndex', 21)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.85,
   "image": "this.AnimatedImageResource_2B3CD29A_32FB_1FC0_41C7_6286D9B6F484",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": 0.82,
   "yaw": 135.16,
   "distance": 100
  }
 ],
 "id": "overlay_091CC17A_2F97_AB38_41C2_ADCA6D1869A8",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.85,
   "yaw": 135.16,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0_HS_3_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": 0.82
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18, this.camera_2985AEDE_32EB_2740_41A4_4453F1EE64BA); this.mainPlayList.set('selectedIndex', 6)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.62,
   "image": "this.AnimatedImageResource_2BCB4298_32FB_1FC0_41BB_D113E0F04988",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -8.48,
   "yaw": 5.02,
   "distance": 100
  }
 ],
 "id": "overlay_265A274D_32FB_6540_41BD_80740500E508",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.62,
   "yaw": 5.02,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -8.48
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5, this.camera_29964ED8_32EB_2740_41BC_DE37811A79D1); this.mainPlayList.set('selectedIndex', 10)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.63,
   "image": "this.AnimatedImageResource_2B349298_32FB_1FC0_41BA_4CAC151C16DF",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -8.23,
   "yaw": -84.91,
   "distance": 100
  }
 ],
 "id": "overlay_24DB3CAD_32FB_EBC0_41BE_EBE8C2917B61",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.63,
   "yaw": -84.91,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -8.23
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2058B13C_2C98_4DA0_41A1_3964E251910A, this.camera_29A78ED2_32EB_2740_41AD_48E6D83A1C9C); this.mainPlayList.set('selectedIndex', 9)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.73,
   "image": "this.AnimatedImageResource_2B342298_32FB_1FC0_41B5_14648F8FC535",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -6.22,
   "yaw": 90.19,
   "distance": 100
  }
 ],
 "id": "overlay_240B84AC_32FB_1BC0_41B2_2FFFF3C6AB4B",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.73,
   "yaw": 90.19,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0_HS_2_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -6.22
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20556E2F_2C98_B7BF_4199_D510D9719841, this.camera_284A1EC1_32EB_2740_41B5_C40625B2ACF5); this.mainPlayList.set('selectedIndex', 24)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.85,
   "image": "this.AnimatedImageResource_2B3FB29B_32FB_1FC0_41C1_2167DC0C69ED",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -1.19,
   "yaw": -28.14,
   "distance": 100
  }
 ],
 "id": "overlay_0A424E64_2F98_5948_418B_4BC9EC103027",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.85,
   "yaw": -28.14,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -1.19
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2, this.camera_2BD42DDD_32EB_2540_41BE_64B08AA2F643); this.mainPlayList.set('selectedIndex', 27)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.82,
   "image": "this.AnimatedImageResource_2B3EC29B_32FB_1FC0_41C7_BC55581016AC",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -3.45,
   "yaw": -73.36,
   "distance": 100
  }
 ],
 "id": "overlay_09DBBAC4_2F9B_F948_41C3_8EFF8C99E627",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.82,
   "yaw": -73.36,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -3.45
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8, this.camera_2DDD3D77_32EB_2540_41AA_36A8837102A7); this.mainPlayList.set('selectedIndex', 20)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.84,
   "image": "this.AnimatedImageResource_2B3E429B_32FB_1FC0_41C6_E706986A81E0",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": 2.07,
   "yaw": 77.12,
   "distance": 100
  }
 ],
 "id": "overlay_091BE03C_2F98_6938_41C2_9037CFBECF0C",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.84,
   "yaw": 77.12,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": 2.07
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E, this.camera_2DD7ED7D_32EB_2540_41C7_730460F0C964); this.mainPlayList.set('selectedIndex', 22)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.86,
   "image": "this.AnimatedImageResource_2B3D129B_32FB_1FC0_41B4_044134544084",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": 0.57,
   "yaw": 8.79,
   "distance": 100
  }
 ],
 "id": "overlay_092DF113_2F98_A8C8_41C0_72D0B8CBB87C",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.86,
   "yaw": 8.79,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0_HS_2_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": 0.57
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C, this.camera_29C2BEF6_32EB_2740_41C7_F23BB426AADE); this.mainPlayList.set('selectedIndex', 16)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.82,
   "image": "this.AnimatedImageResource_2B318299_32FB_1FC0_41C7_42112E94D4C9",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -3.2,
   "yaw": 92.2,
   "distance": 100
  }
 ],
 "id": "overlay_0F9F50C4_2F88_E948_4184_D2A0922F68B8",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.82,
   "yaw": 92.2,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -3.2
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD, this.camera_29300EFC_32EB_2740_41BF_BDC016547267); this.mainPlayList.set('selectedIndex', 18)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.68,
   "image": "this.AnimatedImageResource_2B31D29A_32FB_1FC0_41AF_6EE390A00083",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -7.22,
   "yaw": 168.07,
   "distance": 100
  }
 ],
 "id": "overlay_0EF1CD53_2F88_5B48_41A2_3D0E6A1C93A1",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.68,
   "yaw": 168.07,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -7.22
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.mainPlayList.set('selectedIndex', 24)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.75,
   "image": "this.AnimatedImageResource_2B31429A_32FB_1FC0_41AB_386DA2F2AB97",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -5.72,
   "yaw": -82.4,
   "distance": 100
  }
 ],
 "id": "overlay_0E2E941C_2F88_E8F8_41AF_871639AE983C",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.75,
   "yaw": -82.4,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0_HS_2_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -5.72
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C, this.camera_2E019F73_32EB_2540_4194_949C1DEDD335); this.mainPlayList.set('selectedIndex', 28)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.81,
   "image": "this.AnimatedImageResource_2B379299_32FB_1FC0_4147_5E667F2F14CF",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -3.71,
   "yaw": 79.64,
   "distance": 100
  }
 ],
 "id": "overlay_3372DB1F_2F89_F8F8_41B2_4A2DA0CEC0FF",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.81,
   "yaw": 79.64,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -3.71
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D, this.camera_2E11EF6D_32EB_2540_41C7_EC4524952F35); this.mainPlayList.set('selectedIndex', 15)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.84,
   "image": "this.AnimatedImageResource_2B372299_32FB_1FC0_4194_0FB2FAFFD669",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -2.2,
   "yaw": 49.74,
   "distance": 100
  }
 ],
 "id": "overlay_32E1109E_2F89_A9F8_41BD_CDC406041CC7",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.84,
   "yaw": 49.74,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -2.2
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D, this.camera_2E7FEF79_32EB_2540_41A0_9D2AED2F9C71); this.mainPlayList.set('selectedIndex', 17)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.06,
   "image": "this.AnimatedImageResource_2B375299_32FB_1FC0_41B3_F8BD35EFE02D",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -15.51,
   "yaw": -85.42,
   "distance": 100
  }
 ],
 "id": "overlay_322B0AD8_2F89_B978_41C6_479651166031",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.06,
   "yaw": -85.42,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0_HS_2_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -15.51
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC, this.camera_2E33AF61_32EB_2540_4198_42A51BC69E23); this.mainPlayList.set('selectedIndex', 19)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.69,
   "image": "this.AnimatedImageResource_2B30E299_32FB_1FC0_41B4_6DF2A0A68D56",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -6.97,
   "yaw": -23.11,
   "distance": 100
  }
 ],
 "id": "overlay_0E5F837D_2F88_EF39_41BA_13EB92C250E4",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.69,
   "yaw": -23.11,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0_HS_3_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -6.97
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8, this.camera_2E225F67_32EB_2540_4163_4651E5077486); this.mainPlayList.set('selectedIndex', 20)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.83,
   "image": "this.AnimatedImageResource_2B301299_32FB_1FC0_41C6_F0BF348DCC6C",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": 2.58,
   "yaw": -52.51,
   "distance": 100
  }
 ],
 "id": "overlay_0C541F73_2F88_B748_41B6_10234C2EFE1D",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.83,
   "yaw": -52.51,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0_HS_4_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": 2.58
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6, this.camera_0EBA9D2B_2F88_58D8_41C0_AE3CB1F84EDF)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "items": [
  {
   "hfov": 21.68,
   "image": "this.AnimatedImageResource_2B345298_32FB_1FC0_41B0_0309A53BD74B",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -7.22,
   "yaw": 129.88,
   "distance": 100
  }
 ],
 "id": "overlay_2AF25B5C_32FD_2D40_41BA_F188331B0884",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.68,
   "yaw": 129.88,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -7.22
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608, this.camera_2816DEA3_32EB_27C0_41B4_E924EB095739); this.mainPlayList.set('selectedIndex', 1)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 19.59,
   "image": "this.AnimatedImageResource_2BCF0297_32FB_1FC0_41C1_BEC1F5093A3B",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -26.32,
   "yaw": 159.53,
   "distance": 100
  }
 ],
 "id": "overlay_232E0F5D_32ED_2540_41BE_6921EC53B86B",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 19.59,
   "yaw": 159.53,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -26.32
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20536517_2C99_D560_41C6_36021CA98DBC, this.camera_2802FEA9_32EB_27C0_41C8_FD33497FE99A); this.mainPlayList.set('selectedIndex', 3)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.86,
   "image": "this.AnimatedImageResource_2BCF5297_32FB_1FC0_41BF_723B291E37F4",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -0.19,
   "yaw": -19.09,
   "distance": 100
  }
 ],
 "id": "overlay_2072D4B4_32EF_3BC0_41AC_FA32C56882A0",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.86,
   "yaw": -19.09,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -0.19
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.mainPlayList.set('selectedIndex', 24)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.82,
   "image": "this.AnimatedImageResource_2B3EB29B_32FB_1FC0_41BC_C13945083813",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -3.45,
   "yaw": 65.82,
   "distance": 100
  }
 ],
 "id": "overlay_05294994_2F88_BBC8_417A_AE76ABFAC33E",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.82,
   "yaw": 65.82,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -3.45
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED, this.camera_29E22EEA_32EB_2740_41B1_5832D54670C4); this.mainPlayList.set('selectedIndex', 34)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 9.28,
   "image": "this.AnimatedImageResource_2B25729D_32FB_1FC0_41AC_217D2CF24155",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -3.33,
   "yaw": -8.29,
   "distance": 100
  }
 ],
 "id": "overlay_38651412_2FB9_E8C8_41C5_AB77468D3B8F",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 9.28,
   "yaw": -8.29,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -3.33
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3, this.camera_29F42EE4_32EB_2740_41B6_E8104C027B26); this.mainPlayList.set('selectedIndex', 0)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 12.05,
   "image": "this.AnimatedImageResource_2B26D29D_32FB_1FC0_41BF_12FC0E09B175",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -1.57,
   "yaw": 79.26,
   "distance": 100
  }
 ],
 "id": "overlay_37EAE9C8_2FB9_DB59_4186_FF6FBC98785C",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 12.05,
   "yaw": 79.26,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -1.57
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD, this.camera_29D22EF0_32EB_2740_41C5_7B3F0064F7B3); this.mainPlayList.set('selectedIndex', 36)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 9.76,
   "image": "this.AnimatedImageResource_2B26029E_32FB_1FC0_41B8_7F0344B32506",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -4.71,
   "yaw": -109.78,
   "distance": 100
  }
 ],
 "id": "overlay_3816B355_2FB8_6F48_41C5_1268FF287E65",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 9.76,
   "yaw": -109.78,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0_HS_2_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -4.71
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C, this.camera_28E7CE7F_32EB_2740_419B_32CFD572F694); this.mainPlayList.set('selectedIndex', 28)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 18.84,
   "image": "this.AnimatedImageResource_2B3B529D_32FB_1FC0_41C9_103188F8FCD3",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -0.31,
   "yaw": 45.72,
   "distance": 100
  }
 ],
 "id": "overlay_202FFC63_2F88_D948_41C4_F5F73ACE3321",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 18.84,
   "yaw": 45.72,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -0.31
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED, this.camera_28D4DE85_32EB_27C0_41C8_B219A1A9FFB2); this.mainPlayList.set('selectedIndex', 34)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 18.77,
   "image": "this.AnimatedImageResource_2B24F29D_32FB_1FC0_4155_BF28C67C86E4",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -4.96,
   "yaw": -137.67,
   "distance": 100
  }
 ],
 "id": "overlay_3F8EECD5_2F88_B948_41BD_ED3BC64C4CB9",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 18.77,
   "yaw": -137.67,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -4.96
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8, this.camera_2BC11DF0_32EB_2540_4196_5050438AE5E8); this.mainPlayList.set('selectedIndex', 35)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 9.01,
   "image": "this.AnimatedImageResource_2B27829E_32FB_1FC0_41C7_EB5D104A3339",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -4.71,
   "yaw": 110.16,
   "distance": 100
  }
 ],
 "id": "overlay_37D4AE79_2FB8_D938_4198_2156E31BF796",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 9.01,
   "yaw": 110.16,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -4.71
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21, this.camera_2BC74DF6_32EB_2540_4184_AB66846E4A5C); this.mainPlayList.set('selectedIndex', 37)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 13.47,
   "image": "this.AnimatedImageResource_2B27029E_32FB_1FC0_41BD_793E3BD8B4DE",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -6.85,
   "yaw": -77.5,
   "distance": 100
  }
 ],
 "id": "overlay_35C5EC27_2FB8_58C8_41A9_8AB7550D4132",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 13.47,
   "yaw": -77.5,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -6.85
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18, this.camera_285D8EBB_32EB_27C0_41A9_CCEF21C47D3B); this.mainPlayList.set('selectedIndex', 6)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.63,
   "image": "this.AnimatedImageResource_2B353298_32FB_1FC0_41C3_F755B087B33F",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -8.23,
   "yaw": -150.73,
   "distance": 100
  }
 ],
 "id": "overlay_243F3735_32FD_26C0_41BE_7C175CC3E548",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.63,
   "yaw": -150.73,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -8.23
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E, this.camera_286EDEB5_32EB_27C0_41B6_DD5E2F4D970C); this.mainPlayList.set('selectedIndex', 13)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.8,
   "image": "this.AnimatedImageResource_2B354298_32FB_1FC0_41C2_54C3818A3024",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -4.21,
   "yaw": 30.9,
   "distance": 100
  }
 ],
 "id": "overlay_2470A4AC_32FD_3BC0_41C6_52C3E08D8C2C",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.8,
   "yaw": 30.9,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -4.21
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.mainPlayList.set('selectedIndex', 12)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.71,
   "image": "this.AnimatedImageResource_2B340298_32FB_1FC0_41C6_F0FADFC26DA8",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -6.72,
   "yaw": -5.53,
   "distance": 100
  }
 ],
 "id": "overlay_24569D24_32FD_2AC0_41C1_1DDF467A1C81",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.71,
   "yaw": -5.53,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0_HS_2_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -6.72
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18, this.camera_2DE8AD6B_32EB_2540_41C6_BA26F5EF647A); this.mainPlayList.set('selectedIndex', 6)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.84,
   "image": "this.AnimatedImageResource_2BCB3298_32FB_1FC0_41C0_3540802EE32E",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -2.2,
   "yaw": -103,
   "distance": 100
  }
 ],
 "id": "overlay_26F990D5_32E5_1B40_41C8_8B35FA2236C4",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.84,
   "yaw": -103,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -2.2
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E, this.camera_28C0DE8B_32EB_27C0_41B6_07597C7560B4); this.mainPlayList.set('selectedIndex', 2)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.86,
   "image": "this.AnimatedImageResource_2BC8F297_32FB_1FC0_41A3_9FAAF33E6321",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": 0.57,
   "yaw": 28.39,
   "distance": 100
  }
 ],
 "id": "overlay_202A0F8D_32EF_25C0_41B6_CD8888CD2D10",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.86,
   "yaw": 28.39,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": 0.57
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B, this.camera_28B86E4F_32EB_2740_4188_AB91DCE3ECBD); this.mainPlayList.set('selectedIndex', 33)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 25.51,
   "image": "this.AnimatedImageResource_2B3FD29C_32FB_1FC0_41C9_40D2EF162948",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -5.46,
   "yaw": 177.24,
   "distance": 100
  }
 ],
 "id": "overlay_3F7C3578_2F89_AB38_419D_673D8B878E25",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 25.51,
   "yaw": 177.24,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -5.46
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205F1258_2C98_4FE1_41C1_26F3724FE258, this.camera_28AE6E5B_32EB_2740_41BE_C8F521D42456); this.mainPlayList.set('selectedIndex', 29)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.51,
   "image": "this.AnimatedImageResource_2B3F729C_32FB_1FC0_41B9_D6904FD7CFBD",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -5.34,
   "yaw": -3.39,
   "distance": 100
  }
 ],
 "id": "overlay_3C86D057_2F98_E948_41B1_9C1B8674689B",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.51,
   "yaw": -3.39,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -5.34
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C, this.camera_28B37E55_32EB_2740_41AC_73E61DED1FE5); this.mainPlayList.set('selectedIndex', 16)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 31.1,
   "image": "this.AnimatedImageResource_2B38E29C_32FB_1FC0_41BE_6A8041DC2701",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -3.2,
   "yaw": -114.18,
   "distance": 100
  }
 ],
 "id": "overlay_3AD0725E_2F88_6978_41C7_85CFE783FFA8",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 31.1,
   "yaw": -114.18,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0_HS_2_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -3.2
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C, this.camera_28709EAE_32EB_27C0_41A7_FB6D0D7716F3); this.mainPlayList.set('selectedIndex', 39)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 13.75,
   "image": "this.AnimatedImageResource_2B21229F_32FB_1FC0_417B_FD1BC8F1ED66",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -5.84,
   "yaw": 75.37,
   "distance": 100
  }
 ],
 "id": "overlay_329E204F_2F88_A958_419C_80B1FA61286D",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 13.75,
   "yaw": 75.37,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -5.84
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358, this.camera_2DE22D71_32EB_2540_41B9_AF9F53F567CE); this.mainPlayList.set('selectedIndex', 8)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.76,
   "image": "this.AnimatedImageResource_2B358298_32FB_1FC0_41AA_5B3F8921CBBF",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -5.46,
   "yaw": 50.24,
   "distance": 100
  }
 ],
 "id": "overlay_248C922D_32FD_1EC0_41C4_47A6FC7D0058",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.76,
   "yaw": 50.24,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -5.46
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C, this.camera_2E984F37_32EB_26C0_4187_2FD0AF3F7F03); this.mainPlayList.set('selectedIndex', 28)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 24.64,
   "image": "this.AnimatedImageResource_2B38729C_32FB_1FC0_41C1_64FEB73A360B",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -17.77,
   "yaw": -159.02,
   "distance": 100
  }
 ],
 "id": "overlay_3945A2CC_2F8B_A958_41C6_6536052CEEE9",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 24.64,
   "yaw": -159.02,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -17.77
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D, this.camera_2EA84F31_32EB_26C0_41B2_4C8CD7BF82B9); this.mainPlayList.set('selectedIndex', 32)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.25,
   "image": "this.AnimatedImageResource_2B39929C_32FB_1FC0_41B3_6BB4DFBA5E56",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -5.72,
   "yaw": -55.52,
   "distance": 100
  }
 ],
 "id": "overlay_3B6FFA6A_2F88_5958_41C0_5C457A1863BD",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.25,
   "yaw": -55.52,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -5.72
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B, this.camera_2EBA0F2B_32EB_26C0_41A3_3D771709440A); this.mainPlayList.set('selectedIndex', 31)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 20.46,
   "image": "this.AnimatedImageResource_2B39029C_32FB_1FC0_41C6_B6FC270FD7D2",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -6.72,
   "yaw": 83.03,
   "distance": 100
  }
 ],
 "id": "overlay_3C2EF4AE_2F88_69D8_418A_8B928DADCCD2",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 20.46,
   "yaw": 83.03,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0_HS_2_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -6.72
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD, this.camera_2E885F3D_32EB_26C3_41A5_98C2D55257FF); this.mainPlayList.set('selectedIndex', 30)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 19.78,
   "image": "this.AnimatedImageResource_2B3AB29C_32FB_1FC0_41C3_DB86BDEBDC79",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -4.58,
   "yaw": 23.11,
   "distance": 100
  }
 ],
 "id": "overlay_3A143BB5_2F88_5FC8_41BF_F2606B305090",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 19.78,
   "yaw": 23.11,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0_HS_3_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -4.58
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20279F2F_2C98_75BF_41C0_99581C179788, this.camera_294B8F25_32EB_26C0_41B2_6FCF10006738); this.mainPlayList.set('selectedIndex', 11)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.74,
   "image": "this.AnimatedImageResource_2B35E299_32FB_1FC0_41C2_057D33287441",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -5.97,
   "yaw": -163.04,
   "distance": 100
  }
 ],
 "id": "overlay_257D4C05_32FF_2AC0_41C0_3F6B899C0555",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.74,
   "yaw": -163.04,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -5.97
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8, this.camera_2B00DE26_32EB_26C0_4139_D61096D0DE20); this.mainPlayList.set('selectedIndex', 20)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.84,
   "image": "this.AnimatedImageResource_2B3C629A_32FB_1FC0_418A_BEA60C4213E3",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": 2.07,
   "yaw": -174.1,
   "distance": 100
  }
 ],
 "id": "overlay_0ACC1A3B_2F98_5938_41B0_7CCA7610D103",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.84,
   "yaw": -174.1,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": 2.07
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21, this.camera_2B54CE43_32EB_2740_4191_8DEB2E8CC8B4); this.mainPlayList.set('selectedIndex', 37)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 11.29,
   "image": "this.AnimatedImageResource_2B27C29E_32FB_1FC0_41C1_DCA081628A65",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -2.7,
   "yaw": -2.01,
   "distance": 100
  }
 ],
 "id": "overlay_3546B28D_2FB9_A9D8_41A5_4CD284ACF691",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 11.29,
   "yaw": -2.01,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -2.7
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C, this.camera_2B5A4E3D_32EB_26C0_41B6_9013484B1CC8); this.mainPlayList.set('selectedIndex', 39)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 12.05,
   "image": "this.AnimatedImageResource_2B20A29E_32FB_1FC0_4198_5F87F6E455AD",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -2.2,
   "yaw": -123.73,
   "distance": 100
  }
 ],
 "id": "overlay_34C03F7E_2FB8_D738_41C4_1634F5230E74",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 12.05,
   "yaw": -123.73,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -2.2
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED, this.camera_2ED43F55_32EB_2540_41C2_6CF4AE08D6FB); this.mainPlayList.set('selectedIndex', 34)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 9.79,
   "image": "this.AnimatedImageResource_2BCD3295_32FB_1FC0_4180_96C279E45744",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -2.83,
   "yaw": -12.56,
   "distance": 100
  }
 ],
 "id": "overlay_2263B9BA_2F88_DB38_41C5_054DCA46D850",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 9.79,
   "yaw": -12.56,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -2.83
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8, this.camera_2EE59F4F_32EB_2540_41AC_8BD2CF26D425); this.mainPlayList.set('selectedIndex', 35)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 10.12,
   "image": "this.AnimatedImageResource_2BCE3296_32FB_1FC0_4182_680C02EE694B",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -10.87,
   "yaw": -76.87,
   "distance": 100
  }
 ],
 "id": "overlay_22CBECF0_2F88_D948_41AC_772969ABF684",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 10.12,
   "yaw": -76.87,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -10.87
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD, this.camera_29B9FEC7_32EB_2740_41C3_E69FA389FEFE); this.mainPlayList.set('selectedIndex', 4)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 20.69,
   "image": "this.AnimatedImageResource_2BC93297_32FB_1FC0_41AF_341EE9B1A0E0",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -18.78,
   "yaw": -75.87,
   "distance": 100
  }
 ],
 "id": "overlay_20D44F9D_32EF_25C0_4180_3FE01A29B1B7",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 20.69,
   "yaw": -75.87,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -18.78
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18, this.camera_29A99ECD_32EB_2740_41C6_9F4B17C3B8EE); this.mainPlayList.set('selectedIndex', 6)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.76,
   "image": "this.AnimatedImageResource_2BC97297_32FB_1FC0_41BD_9719F2DE7B67",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -5.46,
   "yaw": 152.49,
   "distance": 100
  }
 ],
 "id": "overlay_21949F1D_32ED_26C0_41B0_122EFD3A64BB",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.76,
   "yaw": 152.49,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -5.46
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20556E2F_2C98_B7BF_4199_D510D9719841, this.camera_295CEF1F_32EB_26C0_41C9_2165A0CA26EA); this.mainPlayList.set('selectedIndex', 24)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.84,
   "image": "this.AnimatedImageResource_2B3D829B_32FB_1FC0_41C3_3B73184222F6",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": 2.07,
   "yaw": -174.1,
   "distance": 100
  }
 ],
 "id": "overlay_07A88E52_2F98_5948_41B0_9BEA34A456AF",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.84,
   "yaw": -174.1,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": 2.07
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.mainPlayList.set('selectedIndex', 26)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.85,
   "image": "this.AnimatedImageResource_2B3D029B_32FB_1FC0_41C3_EF5E7C1FB292",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -1.19,
   "yaw": 1.26,
   "distance": 100
  }
 ],
 "id": "overlay_02C91B7D_2F88_FF38_41BF_8F570C9EAED1",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.85,
   "yaw": 1.26,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -1.19
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.mainPlayList.set('selectedIndex', 26)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.85,
   "image": "this.AnimatedImageResource_2B3EA29B_32FB_1FC0_41BC_7C5C9B6F7CBC",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -1.19,
   "yaw": 46.73,
   "distance": 100
  }
 ],
 "id": "overlay_033C2A8A_2F89_B9D8_41C5_CB0FCA56D020",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.85,
   "yaw": 46.73,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0_HS_2_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -1.19
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205F1258_2C98_4FE1_41C1_26F3724FE258, this.camera_2818EE9D_32EB_27C0_41AB_0D493671CB7F); this.mainPlayList.set('selectedIndex', 29)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 18.76,
   "image": "this.AnimatedImageResource_2B3A329C_32FB_1FC0_41AF_2E0C74D5C05B",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -5.21,
   "yaw": -111.04,
   "distance": 100
  }
 ],
 "id": "overlay_3AC3531F_2FB8_A8F8_41C3_D503EAF381BA",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 18.76,
   "yaw": -111.04,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -5.21
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C, this.camera_2BC88DE4_32EB_2540_41C7_C771A3A6BC90); this.mainPlayList.set('selectedIndex', 16)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.84,
   "image": "this.AnimatedImageResource_2B32029A_32FB_1FC0_41C8_0EB412FEEE55",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -1.95,
   "yaw": 161.54,
   "distance": 100
  }
 ],
 "id": "overlay_0D06FFFC_2F8B_B738_41C3_E8281FF7A978",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.84,
   "yaw": 161.54,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -1.95
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3, this.camera_2896AE67_32EB_2740_41BB_8AECE01647FC); this.mainPlayList.set('selectedIndex', 0)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 25.54,
   "image": "this.AnimatedImageResource_37F87E8B_2FB8_B9D8_41A5_0C5E3F7F78DB",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": 4.58,
   "yaw": 87.55,
   "distance": 100
  }
 ],
 "id": "overlay_20812ADD_2F88_7978_41B9_7CF6BD61B621",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 25.54,
   "yaw": 87.55,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_1_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": 4.58
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8, this.camera_28810E6D_32EB_2740_41BC_CE0094999566); this.mainPlayList.set('selectedIndex', 35)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 25.5,
   "image": "this.AnimatedImageResource_37FFDE8B_2FB8_B9D8_4186_DB2A3F06EEF9",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": 5.59,
   "yaw": 162.67,
   "distance": 100
  }
 ],
 "id": "overlay_21254CCE_2F89_B958_41A9_8C8A5AAFA556",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 25.5,
   "yaw": 162.67,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_1_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": 5.59
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B, this.camera_28998E61_32EB_2740_41BC_019E4819EA8D); this.mainPlayList.set('selectedIndex', 33)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 12.55,
   "image": "this.AnimatedImageResource_2B25C29D_32FB_1FC0_41A2_9F50D43E819C",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": 2.7,
   "yaw": -84.79,
   "distance": 100
  }
 ],
 "id": "overlay_3E7C2000_2F98_E8C8_41BD_69A0E1E99480",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 12.55,
   "yaw": -84.79,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0_HS_2_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": 2.7
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_205F1258_2C98_4FE1_41C1_26F3724FE258, this.camera_2EC3AF5B_32EB_2540_41C5_47DE0CBE9587); this.mainPlayList.set('selectedIndex', 29)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 18.02,
   "image": "this.AnimatedImageResource_2B3BD29D_32FB_1FC0_41A4_C686B19B75FA",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -5.09,
   "yaw": -88.81,
   "distance": 100
  }
 ],
 "id": "overlay_3911E427_2FB9_A8C8_41C3_B2187CD9EDE5",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 18.02,
   "yaw": -88.81,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -5.09
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD, this.camera_2E867F44_32EB_2540_417B_632F07053D52); this.mainPlayList.set('selectedIndex', 4)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.85,
   "image": "this.AnimatedImageResource_2BCFA297_32FB_1FC0_41B7_5B6066D9CCA4",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -1.7,
   "yaw": -174.35,
   "distance": 100
  }
 ],
 "id": "overlay_23900625_32EB_26C0_41B0_0E64528375E4",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.85,
   "yaw": -174.35,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0_HS_0_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -1.7
  }
 ]
},
{
 "useHandCursor": true,
 "rollOverDisplay": false,
 "areas": [
  {
   "class": "HotspotPanoramaOverlayArea",
   "click": "this.startPanoramaWithCamera(this.panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E, this.camera_2EF66F4A_32EB_2540_41B8_E088C5797C77); this.mainPlayList.set('selectedIndex', 2)",
   "mapColor": "#FF0000"
  }
 ],
 "data": {
  "label": "Arrow 07"
 },
 "class": "HotspotPanoramaOverlay",
 "enabledInCardboard": true,
 "items": [
  {
   "hfov": 21.85,
   "image": "this.AnimatedImageResource_2BCFF297_32FB_1FC0_41B3_DA753A417A30",
   "class": "HotspotPanoramaOverlayImage",
   "pitch": -1.44,
   "yaw": 0.5,
   "distance": 100
  }
 ],
 "id": "overlay_2094D91F_32EB_2AC0_41C1_9CF9BC841088",
 "maps": [
  {
   "class": "HotspotPanoramaOverlayMap",
   "hfov": 21.85,
   "yaw": 0.5,
   "image": {
    "class": "ImageResource",
    "levels": [
     {
      "class": "ImageResourceLevel",
      "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0_HS_1_0_0_map.gif",
      "width": 16,
      "height": 16
     }
    ]
   },
   "pitch": -1.44
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B20229E_32FB_1FC0_41B6_F334F8B27A0F",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B21A29F_32FB_1FC0_41AB_2E6C5D2CBDCD",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2055AB86_2C9B_DD60_41AE_3534044FA39C_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BC83297_32FB_1FC0_41B6_038759C92AD5",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BC9A297_32FB_1FC0_41C5_CE4401666F2F",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BC9E297_32FB_1FC0_41A5_F255519409A9",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2051BC7F_2C99_DB9F_41A3_7F461851BDFD_0_HS_2_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B347298_32FB_1FC0_41C0_178E37D4E827",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2058B13C_2C98_4DA0_41A1_3964E251910A_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3E329B_32FB_1FC0_41C7_DB7DAD2A8960",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205B5D0C_2C98_5561_41C2_60FA0CD008EC_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3BA29D_32FB_1FC0_41C1_B5528E9119D2",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205E60C9_2C98_4CE0_41C1_8BFC2EFBA83B_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B36F299_32FB_1FC0_41BF_123AFDDCBDDE",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B360299_32FB_1FC0_41A0_BC4297D417CE",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205F0C6C_2C98_BBA1_4176_27AC220A014D_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B20929E_32FB_1FC0_41B6_7C5A3A00AA22",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B20229E_32FB_1FC0_41B4_13B192EE67B8",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20528CBF_2C9B_F4A0_41AD_73D6EF594B21_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BCAE297_32FB_1FC0_41C5_5B62D9CA8693",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BCA2297_32FB_1FC0_41B0_F82A8B827BE6",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BCA7297_32FB_1FC0_41BD_4E289BAFB7CF",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0_HS_2_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BCB8298_32FB_1FC0_4170_037618EE0AFE",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20551B8D_2C99_BD60_41A8_17F9933B4D18_0_HS_3_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B353299_32FB_1FC0_41B5_98296F7DB4B5",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B355299_32FB_1FC0_41AC_11EC7D912E02",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2052F52B_2C98_B5A7_41C1_190A1EE6969B_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B32E29A_32FB_1FC0_41BC_0FFC40C54186",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205F62E1_2C98_CCA3_41A0_2A99B5D6C1CD_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B33829A_32FB_1FC0_41A5_215351B5D1A2",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B33D29A_32FB_1FC0_4175_9F168C1B4AF0",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B33529A_32FB_1FC0_41C1_54D376687AD6",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0_HS_2_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3CD29A_32FB_1FC0_41C7_6286D9B6F484",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2053E14B_2C98_CDE0_41B4_29B9AE8C86D8_0_HS_3_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BCB4298_32FB_1FC0_41BB_D113E0F04988",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B349298_32FB_1FC0_41BA_4CAC151C16DF",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B342298_32FB_1FC0_41B5_14648F8FC535",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205A4A29_2C98_5FA0_41BC_D20ECBBC6358_0_HS_2_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3FB29B_32FB_1FC0_41C1_2167DC0C69ED",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20588404_2C98_4B61_41C5_F2C3CCA806A2_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3EC29B_32FB_1FC0_41C7_BC55581016AC",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3E429B_32FB_1FC0_41C6_E706986A81E0",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3D129B_32FB_1FC0_41B4_044134544084",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20556E2F_2C98_B7BF_4199_D510D9719841_0_HS_2_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B318299_32FB_1FC0_41C7_42112E94D4C9",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B31D29A_32FB_1FC0_41AF_6EE390A00083",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B31429A_32FB_1FC0_41AB_386DA2F2AB97",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20534B9F_2C98_DD60_41C3_C862F48CC90D_0_HS_2_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B379299_32FB_1FC0_4147_5E667F2F14CF",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B372299_32FB_1FC0_4194_0FB2FAFFD669",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B375299_32FB_1FC0_41B3_F8BD35EFE02D",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0_HS_2_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B30E299_32FB_1FC0_41B4_6DF2A0A68D56",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0_HS_3_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B301299_32FB_1FC0_41C6_F0BF348DCC6C",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205E93DF_2C98_CC9F_41AC_D1DB8FB7820C_0_HS_4_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B345298_32FB_1FC0_41B0_0309A53BD74B",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20599638_2C98_57A0_41B5_A5D841E24D55_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BCF0297_32FB_1FC0_41C1_BEC1F5093A3B",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BCF5297_32FB_1FC0_41BF_723B291E37F4",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2049EDA4_2C99_F4A1_41BC_3087C1F3FA8E_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3EB29B_32FB_1FC0_41BC_C13945083813",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2050358A_2C98_5560_4196_A20C51581287_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B25729D_32FB_1FC0_41AC_217D2CF24155",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B26D29D_32FB_1FC0_41BF_12FC0E09B175",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B26029E_32FB_1FC0_41B8_7F0344B32506",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20559DCB_2C9B_D4E7_41C3_FFBD1B2E7BC8_0_HS_2_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3B529D_32FB_1FC0_41C9_103188F8FCD3",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B24F29D_32FB_1FC0_4155_BF28C67C86E4",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20518F4A_2C9B_B5E0_41C1_4FC31D91B23B_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B27829E_32FB_1FC0_41C7_EB5D104A3339",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B27029E_32FB_1FC0_41BD_793E3BD8B4DE",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2056A555_2C9B_F5E3_41B4_02085029D9DD_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B353298_32FB_1FC0_41C3_F755B087B33F",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B354298_32FB_1FC0_41C2_54C3818A3024",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B340298_32FB_1FC0_41C6_F0FADFC26DA8",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20279F2F_2C98_75BF_41C0_99581C179788_0_HS_2_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BCB3298_32FB_1FC0_41C0_3540802EE32E",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205B2313_2C98_4D60_41B1_B8C40A248C3F_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BC8F297_32FB_1FC0_41A3_9FAAF33E6321",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20536517_2C99_D560_41C6_36021CA98DBC_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3FD29C_32FB_1FC0_41C9_40D2EF162948",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3F729C_32FB_1FC0_41B9_D6904FD7CFBD",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B38E29C_32FB_1FC0_41BE_6A8041DC2701",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205C7B30_2C98_7DA0_4190_0C8686D21B2C_0_HS_2_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B21229F_32FB_1FC0_417B_FD1BC8F1ED66",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2057A2F4_2C9B_CCA0_41BC_9EE9EF1B9803_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B358298_32FB_1FC0_41AA_5B3F8921CBBF",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20263842_2C98_7BE1_41C0_B9E38AE415D5_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B38729C_32FB_1FC0_41C1_64FEB73A360B",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B39929C_32FB_1FC0_41B3_6BB4DFBA5E56",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B39029C_32FB_1FC0_41C6_B6FC270FD7D2",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0_HS_2_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3AB29C_32FB_1FC0_41C3_DB86BDEBDC79",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205F1258_2C98_4FE1_41C1_26F3724FE258_0_HS_3_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B35E299_32FB_1FC0_41C2_057D33287441",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2058ED54_2C98_55E0_41B7_E3F1B58EF64E_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3C629A_32FB_1FC0_418A_BEA60C4213E3",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2026C846_2C98_DBE0_41B8_BA14BCA2D5EB_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B27C29E_32FB_1FC0_41C1_DCA081628A65",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B20A29E_32FB_1FC0_4198_5F87F6E455AD",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20533424_2C9B_CBA1_4196_6ACFB54856D6_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BCD3295_32FB_1FC0_4180_96C279E45744",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BCE3296_32FB_1FC0_4182_680C02EE694B",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_27C207EC_2C98_F4A1_41B3_349F0AE613E3_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BC93297_32FB_1FC0_41AF_341EE9B1A0E0",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BC97297_32FB_1FC0_41BD_9719F2DE7B67",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205313FB_2C99_CCA7_41B8_BFC0AB554790_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3D829B_32FB_1FC0_41C3_3B73184222F6",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3D029B_32FB_1FC0_41C3_EF5E7C1FB292",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3EA29B_32FB_1FC0_41BC_7C5C9B6F7CBC",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_20262F45_2C98_D5E3_419E_42D56EFFC79E_0_HS_2_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3A329C_32FB_1FC0_41AF_2E0C74D5C05B",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_205E29A2_2C98_5CA1_41B9_A6A15E63C1FD_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B32029A_32FB_1FC0_41C8_0EB412FEEE55",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_202439E9_2C98_FCA3_41BF_5BE000A157DC_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_37F87E8B_2FB8_B9D8_41A5_0C5E3F7F78DB",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_1_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_37FFDE8B_2FB8_B9D8_4186_DB2A3F06EEF9",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_1_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B25C29D_32FB_1FC0_41A2_9F50D43E819C",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2051A67C_2C9B_D7A1_41B4_CEE07267F6ED_0_HS_2_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2B3BD29D_32FB_1FC0_41A4_C686B19B75FA",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_2053F819_2C9B_BB60_41C0_6F8182B50F7D_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BCFA297_32FB_1FC0_41B7_5B6066D9CCA4",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0_HS_0_0.png",
   "width": 680,
   "height": 1020
  }
 ]
},
{
 "colCount": 4,
 "rowCount": 6,
 "frameCount": 24,
 "frameDuration": 41,
 "class": "AnimatedImageResource",
 "id": "AnimatedImageResource_2BCFF297_32FB_1FC0_41B3_DA753A417A30",
 "levels": [
  {
   "class": "ImageResourceLevel",
   "url": "media/panorama_22A365E1_2C99_F4A0_41C4_FFE0A0195608_0_HS_1_0.png",
   "width": 680,
   "height": 1020
  }
 ]
}],
 "backgroundPreloadEnabled": true,
 "height": "100%",
 "desktopMipmappingEnabled": false
};

    
    function HistoryData(playList) {
        this.playList = playList;
        this.list = [];
        this.pointer = -1;
    }

    HistoryData.prototype.add = function(index){
        if(this.pointer < this.list.length && this.list[this.pointer] == index) {
            return;
        }
        ++this.pointer;
        this.list.splice(this.pointer, this.list.length - this.pointer, index);
    };

    HistoryData.prototype.back = function(){
        if(!this.canBack()) return;
        this.playList.set('selectedIndex', this.list[--this.pointer]);
    };

    HistoryData.prototype.forward = function(){
        if(!this.canForward()) return;
        this.playList.set('selectedIndex', this.list[++this.pointer]);
    };

    HistoryData.prototype.canBack = function(){
        return this.pointer > 0;
    };

    HistoryData.prototype.canForward = function(){
        return this.pointer >= 0 && this.pointer < this.list.length-1;
    };
    //

    if(script.data == undefined)
        script.data = {};
    script.data["history"] = {};    //playListID -> HistoryData

    TDV.PlayerAPI.defineScript(script);
})();
