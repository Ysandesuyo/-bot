const { token } = require("./token.json");

const { Client, GatewayIntentBits, Events } = require("discord.js");

const { 
    joinVoiceChannel, 
    createAudioPlayer, 
    createAudioResource, 
    AudioPlayerStatus 
} = require('@discordjs/voice');

const client = new Client({
	intents: [
		GatewayIntentBits.Guilds,
		GatewayIntentBits.GuildMessages,
		GatewayIntentBits.MessageContent,
		GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates
	],
});



client.once(Events.ClientReady,ev=>{
  console.log("準備完了！" + ev.application.name);
});

let menkuruusers = [];

client.on("messageCreate",ev=>{
  if(ev.author.id === client.user.id)return;
  const menusers = ev.mentions.users.filter(u => u.id !== client.user.id);
  if(menusers.size > 0){
    const kuruusers = [];
    menusers.forEach(u => {
      kuruusers.push({"id":u.id,"kita":false});
    });
    menkuruusers.push({"msgid":ev.id,"channelid":ev.channelId,"kuruusers":kuruusers,"zenkita":false})
    setTimeout(()=>{
      if(menkuruusers.find(i => i.msgid === ev.id).zenkita === false){
        ev.reply("<@"+ev.author.id+"> メンションした人全員は来なかったねｗｗｗｗｗおつかれｗｗｗｗｗｗｗｗｗｗｗｗｗｗｗｗ");
      }
      menkuruusers = menkuruusers.filter(i => i.msgid !== ev.id);
    },7500)
  }
  if(menkuruusers.length > 0){
    menkuruusers.forEach(i => {
      if(i.channelid === ev.channelId){
        const target = i.kuruusers.find(j=>j.id===ev.author.id);
        if(target){
          target.kita = true;
        }
      }
      if(i.kuruusers.filter(k => k.kita === false).length === 0){
        i.zenkita = true;
      }
    })
  }
});


client.on("voiceStateUpdate",(evold,evnew) => {
  if(evnew.client.id === client.user.id)return;
  if(!evold.channelId && evnew.channelId && evnew.channel.members.size === 1){
    setTimeout(()=>{
      if(evnew.channel.members.size < 2){
        const connection = joinVoiceChannel({
            channelId: evnew.channelId,
            guildId: evnew.guild.id,
            adapterCreator: evnew.guild.voiceAdapterCreator,
        });

        // 2. プレイヤーとリソースの作成
        const player = createAudioPlayer();
        const resource = createAudioResource('./otu.wav'); // 再生したいファイルパス

        player.play(resource);
        connection.subscribe(player);

        // 3. 再生終了を検知して退出
        player.on(AudioPlayerStatus.Idle, () => {
            connection.destroy();
            evnew.disconnect();
        });

        // エラーハンドリング（これがないとエラー時に接続が残り続けることがあります）
        player.on('error', error => {
            console.error(`Error: ${error.message}`);
            connection.destroy();
        });
      }
    },5000)
  }
});

client.login(token);//ここにtoken