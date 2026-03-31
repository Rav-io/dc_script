(async () => {
  const token = ""; // token from your profile get request

  const guildId = ""; // server id from url
  const targetUserId = ""; // user id

  const url = `https://discord.com/api/v9/users/${targetUserId}/profile?type=popout&with_mutual_guilds=true&with_mutual_friends=false&with_mutual_friends_count=false&guild_id=${guildId}`;

  try {
    const res = await fetch(url, {
      headers: {
        'Authorization': token,
        'Accept': '*/*',
        'Accept-Language': 'pl;q=0.9',
        'x-discord-locale': 'pl',
        'x-super-properties': ''
      }
    });

    if (!res.ok) {
      console.error(`Failed: ${res.status}`);
      console.log(await res.text());
      return;
    }

    const data = await res.json();
    const user = data.user || {};
    const member = data.guild_member || {};
    const profile = data.user_profile || {};
    let roleNames = [];
    const roles = member.roles || [];

    if (roles.length > 0) {
      const guildRolesRes = await fetch(`https://discord.com/api/v9/guilds/${guildId}/roles`, {
        headers: { 'Authorization': token }
      });
      const guildRoles = await guildRolesRes.json();
      const roleMap = Object.fromEntries(guildRoles.map(r => [r.id, r.name]));
      roleNames = roles.map(id => roleMap[id] || `Unknown (${id})`);
    }

    const summary = {
      id:user.id,
      username:user.username,
      globalName:user.global_name || null,
      nickname:member.nick || null,
      joinedAt:member.joined_at || null,
      roles:roleNames,
      premiumSince:data.premium_since || null,
      guildBoostSince:data.premium_guild_since || null,
      bio:profile.bio || null,
      pronouns:profile.pronouns || null,
    };

    console.log("User summary:", summary);

  } catch (err) {
    console.error("Error:", err);
  }
})();